import type { NextApiRequest } from "next";
import { isSongElement } from "@/constants/iidx/songElements";
import { findSimilarSongs } from "@/lib/songElements/similar";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { num, resolveVersion, type HandleOutcome } from "./_shared";
import type { IIDXVersion } from "@/types/iidx/version";

export async function handleSongSimilar(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const base = { targetUserId: "", viewerId: null };
  const songIdNum = num(req.query.songId);
  if (songIdNum === null)
    return { result: err(400, "Invalid songId"), ...base };

  const version = resolveVersion(req.query.version) as IIDXVersion;
  const rawLimit = parseInt(String(req.query.limit ?? "10"), 10);
  const limit = isNaN(rawLimit) || rawLimit < 1 ? 10 : Math.min(rawLimit, 50);
  const { group } = req.query;
  if (group !== undefined && group !== "other" && !isSongElement(group))
    return { result: err(400, "Invalid group"), ...base };
  try {
    const result = await findSimilarSongs(songIdNum, version, { limit, offset: Math.max(num(req.query.offset) ?? 0, 0), group });
    return { result: ok(result), ...base };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), ...base };
  }
}

/* ------------------------------ notes ------------------------------ */

/** GET /songs/[songId]/notes */
