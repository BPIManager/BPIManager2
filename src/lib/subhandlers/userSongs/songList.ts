import { songSearchRepo } from "@/lib/db/domains/songs/search";
import { withElements } from "@/lib/songElements/profiles";
import { resolveVersion, targetOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { ok } from "@/middlewares/api/apiResult";
import type { AccessResult } from "@/middlewares/api/withApi";
import type { IIDXVersion } from "@/types/iidx/version";
import type { NextApiRequest } from "next";

/** GET /users/[userId]/songs */
export async function handleSongList(
  req: NextApiRequest,
  access: AccessResult,
): Promise<HandleOutcome<unknown>> {
  const version = resolveVersion(req.query.version) as IIDXVersion;
  const songs = await withElements(await songSearchRepo.getSongList(version));
  return {
    result: ok(songs),
    targetUserId: targetOf(req),
    viewerId: access.viewerId ?? null,
  };
}
