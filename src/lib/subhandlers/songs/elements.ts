import type { NextApiRequest } from "next";
import { SONG_ELEMENTS, isSongElement } from "@/constants/iidx/songElements";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { findPracticeForSong } from "@/lib/songElements/practice";
import { chartKey, getElementProfiles } from "@/lib/songElements/profiles";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import type { SongElementsResponse } from "@/types/songs/songElements";
import { num } from "./_shared";

/** GET /songs/[songId]/elements */
export async function handleSongElements(req: NextApiRequest): Promise<HandlerResult<SongElementsResponse>> {
  const songId = num(req.query.songId);
  if (songId === null) return err(400, "Invalid songId");
  try {
    const [song, rows, profiles] = await Promise.all([songMasterRepo.getTitleDifficultyLevel(songId), songElementsRepo.getElements(songId), getElementProfiles()]);
    if (!song) return err(404, "Song not found");
    const found = new Map(rows.filter((r) => isSongElement(r.element)).map((r) => [r.element, r]));
    const elements =
      found.size === 0
        ? []
        : SONG_ELEMENTS.map((element) => {
            const { strength, share, isMain, sections } = found.get(element) ?? { strength: 0, share: 0, isMain: false, sections: [] };
            return { element, strength, share, isMain, sections };
          }).sort((a, b) => b.share - a.share);
    const values = profiles.get(chartKey(song));
    const practice = values ? await findPracticeForSong(song, values, profiles) : [];
    return ok({ textage: song.textage, elements, practice });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
