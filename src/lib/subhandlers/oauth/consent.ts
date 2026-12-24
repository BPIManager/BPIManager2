import { randomBytes } from "crypto";
import { oauthRepo } from "@/lib/db/domains/oauth";
import type { ConsentInput } from "@/schemas/oauth";
import { reply, type OAuthResult } from "./_shared";

const CODE_TTL_MS = 60_000;

/** POST /oauth/consent。同意した利用者に認可コードを発行し、リダイレクト先を返す */
export async function handleOAuthConsent(
  userId: string,
  body: ConsentInput,
): Promise<OAuthResult> {
  try {
    const client = await oauthRepo.findClientById(body.client_id);
    if (!client) {
      return reply(400, { message: "Unknown client_id" });
    }

    if (!client.redirectUris.includes(body.redirect_uri)) {
      return reply(400, { message: "redirect_uri not registered" });
    }

    const code = randomBytes(32).toString("hex");

    await oauthRepo.createAuthorizationCode({
      code,
      userId,
      clientId: body.client_id,
      redirectUri: body.redirect_uri,
      codeChallenge: body.code_challenge,
      codeChallengeMethod: body.code_challenge_method,
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    });

    const redirectUrl = new URL(body.redirect_uri);
    redirectUrl.searchParams.set("code", code);
    if (body.state) redirectUrl.searchParams.set("state", body.state);

    return reply(200, { redirectUrl: redirectUrl.toString() });
  } catch (error: unknown) {
    console.error("OAuth Consent Error:", error);
    const errorMessage = "Internal Server Error";
    return reply(500, { message: errorMessage });
  }
}
