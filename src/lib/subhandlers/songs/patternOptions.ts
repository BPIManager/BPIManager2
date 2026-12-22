import type { NextApiRequest } from "next";
import { songOptionVotesRepo } from "@/lib/db/domains/songOptionVotes";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { evaluatePlayOptions, OPTION_PATTERNS } from "@/lib/tickets/playOptions";
import { recommendedSRandomTier } from "@/lib/tickets/sRandom";
import { err, ok } from "@/middlewares/api/apiResult";
import { resolveOptionalUid } from "@/middlewares/api/resolveOptionalUid";
import type { HandlerResult } from "@/types/api";
import type { PlayOptionsResponse, PlaySideKey } from "@/types/songs/playOptions";
import { num } from "./_shared";

/** GET /songs/[songId]/patterns/options */
export async function handleSongPlayOptions(req: NextApiRequest): Promise<HandlerResult<PlayOptionsResponse>> {
  const songId = num(req.query.songId);
  if (songId === null) return err(400, "Invalid songId");
  try {
    const viewerId = (await resolveOptionalUid(req)) ?? null;
    const [ratios, song, votes] = await Promise.all([songPatternsRepo.getTopRatios(songId, OPTION_PATTERNS), songMasterRepo.getTitleDifficultyLevel(songId), songOptionVotesRepo.getCounts(songId, viewerId)]);
    const evaluated = evaluatePlayOptions(ratios, song ? recommendedSRandomTier(song) : null);
    if (!evaluated) return ok(null);
    const withVotes = (side: PlaySideKey) => ({
      ...evaluated[side],
      options: evaluated[side].options.map((o) => {
        const v = votes.find((x) => x.side === side && x.option === o.option);
        return { ...o, upvotes: v?.count ?? 0, myVote: v?.mine ?? false };
      }),
    });
    return ok({ "1P": withVotes("1P"), "2P": withVotes("2P") });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
