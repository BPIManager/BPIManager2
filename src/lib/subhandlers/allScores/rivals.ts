import { allScoresSelfRivalRepo } from "@/lib/db/aggregates/allScores/selfAndRivals";
import { resolveVersion, type HandleOutcome } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import type { AccessResult } from "@/middlewares/api/withApi";
import type { NextApiRequest } from "next";
import type { AllSongRivalsBody } from "./_shared";

export async function handleAllSongRivals(
  req: NextApiRequest,
  access: AccessResult,
): Promise<HandleOutcome<AllSongRivalsBody>> {
  const targetUserId =
    typeof req.query.userId === "string" ? req.query.userId : "";
  const viewerId = access.viewerId ?? null;
  const { songId } = req.query;

  if (!targetUserId || !songId) {
    return {
      result: err(400, "Missing required parameters"),
      targetUserId,
      viewerId,
    };
  }

  const version = resolveVersion(req.query.version);
  const rivalsScores = await allScoresSelfRivalRepo.getRivalScoresForAllSong({
    followerId: targetUserId,
    viewerId: viewerId ?? undefined,
    songId: Number(songId),
    version,
  });

  return {
    result: ok({
      songId: Number(songId),
      version,
      rivals: rivalsScores.map((r) => ({
        userId: r.userId,
        userName: r.userName,
        profileImage: r.profileImage,
        exScore: r.exScore,
        bpi: r.bpi !== null ? Number(r.bpi) : null,
        clearState: r.clearState,
        lastPlayed: r.lastPlayed,
      })),
    }),
    targetUserId,
    viewerId,
  };
}
