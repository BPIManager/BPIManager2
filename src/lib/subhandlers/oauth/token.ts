import { randomBytes } from "crypto";
import type { NextApiRequest } from "next";
import { oauthRepo } from "@/lib/db/domains/oauth";
import { tokenRequestSchema } from "@/schemas/oauth";
import { hashCredential } from "@/utils/common/hashCredential";
import { timingSafeEqual } from "@/utils/common/timingSafeEqual";
import { verifyPkce } from "@/utils/oauth/pkce";
import { reply, type OAuthResult } from "./_shared";

const ACCESS_TOKEN_TTL_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * client_secret_basic(Authorizationヘッダー)またはclient_secret_post(body)のどちらでも受け付ける。
 * Basic と body の client_id が食い違う場合・どちらからも得られない場合は null（invalid_client）。
 */
function extractClientCredentials(
  req: NextApiRequest,
  bodyClientId: string | undefined,
  bodyClientSecret: string | undefined,
): { clientId: string; clientSecret: string | undefined } | null {
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Basic ")) {
    const decoded = Buffer.from(authHeader.slice(6), "base64").toString(
      "utf-8",
    );
    const separatorIndex = decoded.indexOf(":");
    if (separatorIndex !== -1) {
      const clientId = decoded.slice(0, separatorIndex);
      if (!clientId || (bodyClientId && bodyClientId !== clientId)) {
        return null;
      }
      return {
        clientId,
        clientSecret: decoded.slice(separatorIndex + 1),
      };
    }
  }

  if (!bodyClientId) return null;
  return { clientId: bodyClientId, clientSecret: bodyClientSecret };
}

/** POST /oauth/token。認可コードをアクセストークンに引き換える */
export async function handleOAuthToken(
  req: NextApiRequest,
): Promise<OAuthResult> {
  const parsed = tokenRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply(400, {
      error: "invalid_request",
      error_description:
        parsed.error.issues[0]?.message ?? "Invalid token request",
    });
  }

  const { grant_type, code, redirect_uri, code_verifier } = parsed.data;

  if (grant_type !== "authorization_code") {
    return reply(400, { error: "unsupported_grant_type" });
  }

  const credentials = extractClientCredentials(
    req,
    parsed.data.client_id,
    parsed.data.client_secret,
  );
  if (!credentials) {
    return reply(401, { error: "invalid_client" });
  }
  const { clientId: client_id, clientSecret: client_secret } = credentials;

  try {
    const authCode = await oauthRepo.findAuthorizationCode(code);

    if (
      !authCode ||
      authCode.clientId !== client_id ||
      authCode.redirectUri !== redirect_uri
    ) {
      return reply(400, { error: "invalid_grant" });
    }

    if (!verifyPkce(code_verifier, authCode.codeChallenge)) {
      return reply(400, { error: "invalid_grant" });
    }

    const client = await oauthRepo.findClientById(client_id);

    // コードの発行後に削除されたクライアントには発行しない
    if (!client) return reply(401, { error: "invalid_client" });

    // userId が設定された（Settings から手動発行の）クライアントは confidential とし client_secret の一致を必須にする。DCR の public クライアントは PKCE のみで完結する。
    if (client.userId) {
      if (
        !client_secret ||
        !client.clientSecret ||
        !timingSafeEqual(hashCredential(client_secret), client.clientSecret)
      ) {
        return reply(401, { error: "invalid_client" });
      }
    }

    // 検証がすべて通ってから消費する。誤ったリクエストで正規ユーザーのコードを潰されないため。
    if (!(await oauthRepo.consumeAuthorizationCode(code))) {
      return reply(400, { error: "invalid_grant" });
    }

    const accessToken = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + ACCESS_TOKEN_TTL_MS);

    await oauthRepo.createAccessToken({
      token: accessToken,
      userId: authCode.userId,
      clientId: client_id,
      expiresAt,
    });

    return reply(200, {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    });
  } catch (error: unknown) {
    console.error("OAuth Token Exchange Error:", error);
    return reply(500, { error: "server_error" });
  }
}
