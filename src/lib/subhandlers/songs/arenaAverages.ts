import type { NextApiRequest } from "next";
import { readArenaAverages } from "@/lib/arena/averages";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage, type HandleOutcome } from "@/lib/subhandlers/shared";
export async function handleSongArenaAverages(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const base = { targetUserId: "", viewerId: null };
  const { songId } = req.query;
  if (!songId || Array.isArray(songId)) {
    return { result: err(400, "songId is required"), ...base };
  }
  try {
    const song = await songMasterRepo.getTitleDifficultyLevel(Number(songId));
    if (!song) return { result: err(404, "Song not found"), ...base };

    const { difficultyLevel } = song;
    if (difficultyLevel !== 11 && difficultyLevel !== 12) {
      return { result: ok(null), ...base };
    }

    const entries = await readArenaAverages(arenaDataVersion, difficultyLevel);
    const entry = entries.find(
      (e) => e.title === song.title && e.difficulty === song.difficulty,
    );
    if (!entry) return { result: err(404, "Not found"), ...base };
    return { result: ok(entry.averages), ...base };
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), ...base };
  }
}

/** GET /songs/[songId]/definitions */
