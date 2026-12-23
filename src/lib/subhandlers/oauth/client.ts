import type { NextApiRequest } from "next";
import { oauthRepo } from "@/lib/db/domains/oauth";
import { redirectHostsOf } from "@/utils/oauth/redirectHosts";
import { reply, type OAuthResult } from "./_shared";

/** GET /oauth/client。同意画面に出す、接続元クライアントの名前とリダイレクト先 */
export async function handleOAuthClientInfo(
  req: NextApiRequest,
): Promise<OAuthResult> {
  const clientId =
    typeof req.query.client_id === "string" ? req.query.client_id : undefined;
  if (!clientId) {
    return reply(400, { message: "client_id is required" });
  }

  const client = await oauthRepo.findClientById(clientId);
  if (!client) {
    return reply(404, { message: "Unknown client_id" });
  }

  const redirectUri =
    typeof req.query.redirect_uri === "string"
      ? req.query.redirect_uri
      : undefined;
  const redirectUriRegistered =
    redirectUri !== undefined && client.redirectUris.includes(redirectUri);

  return reply(200, {
    clientName: client.clientName ?? null,
    redirectHosts: redirectHostsOf(client.redirectUris),
    redirectUriRegistered,
  });
}
