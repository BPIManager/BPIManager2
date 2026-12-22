import type { NextApiRequest } from "next";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { resolveOptionalUid } from "@/middlewares/api/resolveOptionalUid";
import { err, ok } from "@/middlewares/api/apiResult";
import { FILTER_PATTERNS } from "@/lib/tickets/playOptions";
import { filterOf, focusOf, num, otherFocusOptions, resolveFocus } from "./_shared";
import { type HandleOutcome } from "@/lib/subhandlers/shared";
export async function handleSongPatternsList(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const songId = num(req.query.songId);
  if (songId === null) {
    return {
      result: err(400, "Invalid songId"),
      targetUserId: "",
      viewerId: null,
    };
  }
  const cursorRaw = req.query.cursor;
  const cursor =
    cursorRaw && !Array.isArray(cursorRaw) ? parseInt(cursorRaw, 10) : 0;
  if (isNaN(cursor) || cursor < 0) {
    return {
      result: err(400, "Invalid cursor"),
      targetUserId: "",
      viewerId: null,
    };
  }
  const sortByRaw = req.query.sortBy;
  const sortBy =
    sortByRaw === "upvote" || sortByRaw === "score" ? sortByRaw : "score";
  const focus = focusOf(req.query.focus);
  if (focus === null) {
    return { result: err(400, "Invalid focus"), targetUserId: "", viewerId: null };
  }
  const filter = filterOf(req.query.option);
  if (filter === null) {
    return { result: err(400, "Invalid option"), targetUserId: "", viewerId: null };
  }
  const only = FILTER_PATTERNS[filter];
  const viewerId = (await resolveOptionalUid(req)) ?? null;
  const focusOptions = await songPatternsRepo.getFocusOptions(songId);
  const [resolved, otherOptions] = await Promise.all([resolveFocus(songId, focus, focusOptions), otherFocusOptions(songId, focusOptions)]);
  if (resolved === null) {
    return { result: err(404, "Chart not available"), targetUserId: "", viewerId };
  }
  const page =
    "slot" in resolved
      ? await songPatternsRepo.getPatterns(songId, cursor, viewerId ?? undefined, sortBy, resolved.slot, only)
      : await songPatternsRepo.getPatternsByRanking(songId, cursor, viewerId ?? undefined, sortBy, resolved.ranking, only);
  return {
    result: ok({
      ...page,
      focusOptions: focusOptions.map(({ slot, element }) => ({ slot, element })),
      otherOptions,
      // 公開 API の呼び出し元のために残している値。既定はいつも譜面全体
      defaultFocus: "0",
    }),
    targetUserId: "",
    viewerId,
  };
}

/** GET /songs/[songId]/patterns/search */
