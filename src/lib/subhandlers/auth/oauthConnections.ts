import type { NextApiRequest } from "next";
import { oauthRepo } from "@/lib/db/domains/oauth";
import { revokeOAuthConnection } from "@/lib/db/orchestrators/oauthRevocation";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage, authUidOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { revokeConnectionSchema } from "@/schemas/oauth";
import type { OAuthConnection } from "@/types/auth/oauthConnections";
import { redirectHostsOf } from "@/utils/oauth/redirectHosts";

/** GET /oauthConnections */
export async function handleListOauthConnections(
  req: NextApiRequest,
): Promise<HandleOutcome<OAuthConnection[]>> {
  const uid = authUidOf(req);
  const outcome = { targetUserId: uid, viewerId: uid };
  try {
    const rows = await oauthRepo.listConnections(uid);
    return {
      ...outcome,
      result: ok(
        rows.map((r) => ({
          clientId: r.clientId,
          clientName: r.clientName,
          redirectHosts: redirectHostsOf(r.redirectUris),
          connectedAt: new Date(r.connectedAt).toISOString(),
          expiresAt: new Date(r.expiresAt).toISOString(),
        })),
      ),
    };
  } catch (error: unknown) {
    return { ...outcome, result: err(500, toErrorMessage(error)) };
  }
}

/** DELETE /oauthConnections。body は { client_id } */
export async function handleRevokeOauthConnection(
  req: NextApiRequest,
): Promise<HandleOutcome<{ revoked: true }>> {
  const uid = authUidOf(req);
  const outcome = { targetUserId: uid, viewerId: uid };
  const parsed = revokeConnectionSchema.safeParse(req.body);
  if (!parsed.success)
    return { ...outcome, result: err(400, "client_id is required") };
  try {
    await revokeOAuthConnection(uid, parsed.data.client_id);
    return { ...outcome, result: ok({ revoked: true }) };
  } catch (error: unknown) {
    return { ...outcome, result: err(500, toErrorMessage(error)) };
  }
}
