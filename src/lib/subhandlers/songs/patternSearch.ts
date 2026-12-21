import type { NextApiRequest } from "next";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { err, ok } from "@/middlewares/api/apiResult";
import { focusOf, num, resolveFocus } from "./_shared";
import { type HandleOutcome } from "@/lib/subhandlers/shared";
export async function handleSongPatternSearch(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const base = { targetUserId: "", viewerId: null };
  const songId = num(req.query.songId);
  if (songId === null) return { result: err(400, "Invalid songId"), ...base };

  const q = req.query.q;
  if (!q || Array.isArray(q) || !/^\d{7}$/.test(q)) {
    return { result: err(400, "Invalid pattern"), ...base };
  }
  const focus = focusOf(req.query.focus);
  if (focus === null) return { result: err(400, "Invalid focus"), ...base };
  const resolved = await resolveFocus(songId, focus, await songPatternsRepo.getFocusOptions(songId));
  if (resolved === null) return { result: err(404, "Chart not available"), ...base };
  const result = await songPatternsRepo.searchPattern(songId, q, "slot" in resolved ? resolved.slot : 0);
  if (!result) return { result: ok(null), ...base };
  const computed = "ranking" in resolved ? resolved.ranking.byPattern.get(q) : undefined;
  return { result: ok(computed ? { ...result, rank: computed.rank, topRatio: computed.topRatio } : result), ...base };
}

/** POST|DELETE /songs/[songId]/patterns/[pattern]/vote */
