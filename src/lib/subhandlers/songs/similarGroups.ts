import type { NextApiRequest } from "next";
import { countSimilarGroups } from "@/lib/songElements/similar";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { SimilarGroupsResponse } from "@/types/songs/songInfo";
import { num, resolveVersion, type IIDXVersion } from "./_shared";

/** GET /songs/[songId]/similar-groups */
export async function handleSongSimilarGroups(req: NextApiRequest): Promise<HandlerResult<SimilarGroupsResponse>> {
  const songId = num(req.query.songId);
  if (songId === null) return err(400, "Invalid songId");
  try {
    return ok(await countSimilarGroups(songId, resolveVersion(req.query.version) as IIDXVersion));
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
