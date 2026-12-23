import { db } from "@/lib/db";
import { oauthRepo } from "@/lib/db/domains/oauth";

/** 手動発行のクライアントを発行・再発行する。前のクライアントで発行した認可コード・トークンも消す */
export async function reissueUserOAuthClient(
  input: Parameters<typeof oauthRepo.upsertUserClient>[1],
): Promise<void> {
  await db.transaction().execute(async (trx) => {
    const previous = await oauthRepo.lockClientIdByUserId(trx, input.userId);
    if (previous) await oauthRepo.deleteGrants(trx, previous);
    await oauthRepo.upsertUserClient(trx, input);
  });
}

/** 手動発行のクライアントを、発行済みの認可コード・トークンごと削除する */
export async function deleteUserOAuthClient(userId: string): Promise<void> {
  await db.transaction().execute(async (trx) => {
    const clientId = await oauthRepo.lockClientIdByUserId(trx, userId);
    if (!clientId) return;
    await oauthRepo.deleteGrants(trx, clientId);
    await oauthRepo.deleteClientByUserId(trx, userId);
  });
}

/** 利用者が 1 つのクライアントとの連携を切る。クライアントの登録と、ほかの利用者の連携は残す */
export async function revokeOAuthConnection(
  userId: string,
  clientId: string,
): Promise<void> {
  await db
    .transaction()
    .execute((trx) => oauthRepo.deleteGrants(trx, clientId, userId));
}
