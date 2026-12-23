import { randomBytes } from "crypto";
import { NextApiRequest, NextApiResponse } from "next";
import { oauthRepo } from "@/lib/db/domains/oauth";
import { withRateLimit } from "@/middlewares/api/withRateLimit";
import { tokenRequestSchema } from "@/schemas/oauth";
import { timingSafeEqual } from "@/utils/common/timingSafeEqual";
import { hashCredential } from "@/utils/common/hashCredential";
import { verifyPkce } from "@/utils/oauth/pkce";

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

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "invalid_request" });
  }

  const parsed = tokenRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "invalid_request",
      error_description:
        parsed.error.issues[0]?.message ?? "Invalid token request",
    });
  }

  const { grant_type, code, redirect_uri, code_verifier } = parsed.data;

  if (grant_type !== "authorization_code") {
    return res.status(400).json({ error: "unsupported_grant_type" });
  }

  const credentials = extractClientCredentials(
    req,
    parsed.data.client_id,
    parsed.data.client_secret,
  );
  if (!credentials) {
    return res.status(401).json({ error: "invalid_client" });
  }
  const { clientId: client_id, clientSecret: client_secret } = credentials;

  try {
    const authCode = await oauthRepo.findAuthorizationCode(code);

    if (
      !authCode ||
      authCode.clientId !== client_id ||
      authCode.redirectUri !== redirect_uri
    ) {
      return res.status(400).json({ error: "invalid_grant" });
    }

    if (!verifyPkce(code_verifier, authCode.codeChallenge)) {
      return res.status(400).json({ error: "invalid_grant" });
    }

    const client = await oauthRepo.findClientById(client_id);

    // コードの発行後に削除されたクライアントには発行しない
    if (!client) return res.status(401).json({ error: "invalid_client" });

    // userId が設定された（Settings から手動発行の）クライアントは confidential とし client_secret の一致を必須にする。DCR の public クライアントは PKCE のみで完結する。
    if (client.userId) {
      if (
        !client_secret ||
        !client.clientSecret ||
        !timingSafeEqual(hashCredential(client_secret), client.clientSecret)
      ) {
        return res.status(401).json({ error: "invalid_client" });
      }
    }

    // 検証がすべて通ってから消費する。誤ったリクエストで正規ユーザーのコードを潰されないため。
    if (!(await oauthRepo.consumeAuthorizationCode(code))) {
      return res.status(400).json({ error: "invalid_grant" });
    }

    const accessToken = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + ACCESS_TOKEN_TTL_MS);

    await oauthRepo.createAccessToken({
      token: accessToken,
      userId: authCode.userId,
      clientId: client_id,
      expiresAt,
    });

    return res.status(200).json({
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: Math.floor(ACCESS_TOKEN_TTL_MS / 1000),
    });
  } catch (error: unknown) {
    console.error("OAuth Token Exchange Error:", error);
    return res.status(500).json({ error: "server_error" });
  }
}

export default withRateLimit(handler, { windowMs: 60_000, max: 30, name: "oauth-token" });
