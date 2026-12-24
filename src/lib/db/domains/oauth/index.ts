import { db } from "@/lib/db";
import type { Transaction } from "kysely";
import type { Database } from "@/types/db";
import { hashCredential } from "@/utils/common/hashCredential";

interface CreateAuthorizationCodeInput {
  code: string;
  userId: string;
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  expiresAt: Date;
}

interface CreateAccessTokenInput {
  token: string;
  userId: string;
  clientId: string;
  expiresAt: Date;
}

interface UpsertUserClientInput {
  userId: string;
  clientId: string;
  clientSecret: string;
  redirectUris: string[];
}

/**
 * MCPサーバー(/api/mcp)向けOAuth 2.0 (Authorization Code + PKCE + Dynamic Client
 * Registration)のクライアント登録・認可コード・アクセストークンを扱うリポジトリ。
 */
class OAuthRepository {
  async registerClient(
    clientId: string,
    clientName: string | undefined,
    redirectUris: string[],
  ) {
    await db
      .insertInto("oauthClients")
      .values({
        clientId,
        clientName: clientName ?? null,
        redirectUris: JSON.stringify(redirectUris),
        createdAt: new Date(),
      })
      .execute();
  }

  async findClientById(clientId: string) {
    const row = await db
      .selectFrom("oauthClients")
      .selectAll()
      .where("clientId", "=", clientId)
      .executeTakeFirst();

    if (!row) return null;

    return {
      ...row,
      redirectUris: JSON.parse(row.redirectUris) as string[],
    };
  }

  async findClientByUserId(userId: string) {
    const row = await db
      .selectFrom("oauthClients")
      .selectAll()
      .where("userId", "=", userId)
      .executeTakeFirst();

    if (!row) return null;

    return {
      ...row,
      redirectUris: JSON.parse(row.redirectUris) as string[],
    };
  }

  /**
   * Settings 画面から手動発行される confidential client（client_secret 検証あり）を1ユーザー1件で登録・再発行する。
   * userId の UNIQUE 制約により再発行は既存行を上書きする（apiKeysRepo.upsert と同じ方針）。
   */
  async upsertUserClient(
    trx: Transaction<Database>,
    input: UpsertUserClientInput,
  ) {
    const hashed = hashCredential(input.clientSecret);
    const secretLast4 = input.clientSecret.slice(-4);
    await trx
      .insertInto("oauthClients")
      .values({
        clientId: input.clientId,
        userId: input.userId,
        clientSecret: hashed,
        secretLast4,
        redirectUris: JSON.stringify(input.redirectUris),
        createdAt: new Date(),
      })
      .onDuplicateKeyUpdate({
        clientId: input.clientId,
        clientSecret: hashed,
        secretLast4,
        redirectUris: JSON.stringify(input.redirectUris),
      })
      .execute();
  }

  /** 手動発行したクライアントの clientId を、行をロックして取得する */
  async lockClientIdByUserId(trx: Transaction<Database>, userId: string) {
    const row = await trx
      .selectFrom("oauthClients")
      .select("clientId")
      .where("userId", "=", userId)
      .forUpdate()
      .executeTakeFirst();
    return row?.clientId ?? null;
  }

  async deleteClientByUserId(trx: Transaction<Database>, userId: string) {
    await trx
      .deleteFrom("oauthClients")
      .where("userId", "=", userId)
      .execute();
  }

  /**
   * クライアントに発行した認可コードとアクセストークンを消す。
   * @param userId 指定すると、その利用者の分だけにする
   */
  async deleteGrants(
    trx: Transaction<Database>,
    clientId: string,
    userId?: string,
  ) {
    for (const table of [
      "oauthAuthorizationCodes",
      "oauthAccessTokens",
    ] as const) {
      await trx
        .deleteFrom(table)
        .where("clientId", "=", clientId)
        .$if(userId !== undefined, (qb) => qb.where("userId", "=", userId!))
        .execute();
    }
  }

  /** 利用者が連携中（有効なアクセストークンがある）のクライアント。新しく連携した順 */
  async listConnections(userId: string) {
    const rows = await db
      .selectFrom("oauthAccessTokens as t")
      .innerJoin("oauthClients as c", "c.clientId", "t.clientId")
      .select(["c.clientId", "c.clientName", "c.redirectUris"])
      .select((eb) => [
        eb.fn.max("t.createdAt").as("connectedAt"),
        eb.fn.max("t.expiresAt").as("expiresAt"),
      ])
      .where("t.userId", "=", userId)
      .where("t.expiresAt", ">", new Date())
      .groupBy(["c.clientId", "c.clientName", "c.redirectUris"])
      .orderBy("connectedAt", "desc")
      .execute();
    return rows.map((r) => ({
      ...r,
      redirectUris: JSON.parse(r.redirectUris) as string[],
    }));
  }

  async createAuthorizationCode(input: CreateAuthorizationCodeInput) {
    await db
      .insertInto("oauthAuthorizationCodes")
      .values({
        code: input.code,
        userId: input.userId,
        clientId: input.clientId,
        redirectUri: input.redirectUri,
        codeChallenge: input.codeChallenge,
        codeChallengeMethod: input.codeChallengeMethod,
        expiresAt: input.expiresAt,
        createdAt: new Date(),
      })
      .execute();
  }

  /** 未消費かつ期限内の認可コードを消費せずに取得する。検証が通ってから consumeAuthorizationCode で消費する。 */
  async findAuthorizationCode(code: string) {
    return await db
      .selectFrom("oauthAuthorizationCodes")
      .selectAll()
      .where("code", "=", code)
      .where("consumedAt", "is", null)
      .where("expiresAt", ">", new Date())
      .executeTakeFirst();
  }

  /**
   * 認可コードを検証し、1回限りの使用として消費する。
   * `consumedAt`更新のUPDATE結果(numUpdatedRows)で同時多重使用を防ぐ。
   */
  async consumeAuthorizationCode(code: string) {
    const now = new Date();

    const row = await db
      .selectFrom("oauthAuthorizationCodes")
      .selectAll()
      .where("code", "=", code)
      .where("consumedAt", "is", null)
      .where("expiresAt", ">", now)
      .executeTakeFirst();

    if (!row) return null;

    const result = await db
      .updateTable("oauthAuthorizationCodes")
      .set({ consumedAt: now })
      .where("code", "=", code)
      .where("consumedAt", "is", null)
      .executeTakeFirst();

    if (result.numUpdatedRows !== 1n) return null;

    return row;
  }

  async createAccessToken(input: CreateAccessTokenInput) {
    await db
      .insertInto("oauthAccessTokens")
      .values({
        token: input.token,
        userId: input.userId,
        clientId: input.clientId,
        expiresAt: input.expiresAt,
        createdAt: new Date(),
      })
      .execute();
  }

  /** 有効なアクセストークン。発行元のクライアントが消えていれば無効とみなす */
  async findAccessToken(token: string) {
    return db
      .selectFrom("oauthAccessTokens as t")
      .innerJoin("oauthClients as c", "c.clientId", "t.clientId")
      .selectAll("t")
      .where("t.token", "=", token)
      .where("t.expiresAt", ">", new Date())
      .executeTakeFirst();
  }
}

export const oauthRepo = new OAuthRepository();
