import type { NextApiRequest } from "next";
import crypto from "crypto";
import { oauthRepo } from "@/lib/db/domains/oauth";
import {
  deleteUserOAuthClient,
  reissueUserOAuthClient,
} from "@/lib/db/orchestrators/oauthRevocation";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import { toErrorMessage, authUidOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { manageClientSchema } from "@/schemas/oauth";

export async function handleGetOauthClient(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const uid = authUidOf(req);
  try {
    const client = await oauthRepo.findClientByUserId(uid);
    return {
      result: ok({
        exists: !!client,
        clientId: client?.clientId ?? null,
        maskedSecret: client?.secretLast4
          ? `****${client.secretLast4}`
          : null,
        redirectUris: client?.redirectUris ?? null,
      }),
      targetUserId: uid,
      viewerId: uid,
    };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}

/** PUT /oauthClient */
export async function handleUpsertOauthClient(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const uid = authUidOf(req);
  const parsed = manageClientSchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, manageClientSchema),
      targetUserId: uid,
      viewerId: uid,
    };
  }
  try {
    const clientId = crypto.randomBytes(16).toString("hex");
    const clientSecret = crypto.randomBytes(32).toString("hex");
    await reissueUserOAuthClient({
      userId: uid,
      clientId,
      clientSecret,
      redirectUris: parsed.data.redirect_uris,
    });
    return {
      result: ok({
        clientId,
        clientSecret,
        redirectUris: parsed.data.redirect_uris,
      }),
      targetUserId: uid,
      viewerId: uid,
    };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}

/** DELETE /oauthClient （v1 は 204） */
export async function handleDeleteOauthClient(
  req: NextApiRequest,
): Promise<HandleOutcome<{ deleted: true }>> {
  const uid = authUidOf(req);
  try {
    await deleteUserOAuthClient(uid);
    return {
      result: ok({ deleted: true }),
      targetUserId: uid,
      viewerId: uid,
    };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: uid,
      viewerId: uid,
    };
  }
}
