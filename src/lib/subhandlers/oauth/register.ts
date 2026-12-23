import { randomBytes } from "crypto";
import type { NextApiRequest } from "next";
import { oauthRepo } from "@/lib/db/domains/oauth";
import { registerClientSchema } from "@/schemas/oauth";
import { reply, type OAuthResult } from "./_shared";

/** POST /oauth/register（Dynamic Client Registration） */
export async function handleOAuthRegister(
  req: NextApiRequest,
): Promise<OAuthResult> {
  const parsed = registerClientSchema.safeParse(req.body);
  if (!parsed.success) {
    return reply(400, {
      error: "invalid_client_metadata",
      error_description:
        parsed.error.issues[0]?.message ?? "Invalid client metadata",
    });
  }

  try {
    const clientId = randomBytes(16).toString("hex");
    const { redirect_uris, client_name } = parsed.data;

    await oauthRepo.registerClient(clientId, client_name, redirect_uris);

    return reply(201, {
      client_id: clientId,
      client_id_issued_at: Math.floor(Date.now() / 1000),
      client_name,
      redirect_uris,
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code"],
      response_types: ["code"],
    });
  } catch (error: unknown) {
    console.error("OAuth Client Registration Error:", error);
    return reply(500, { error: "server_error" });
  }
}
