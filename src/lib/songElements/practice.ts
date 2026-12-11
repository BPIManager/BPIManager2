import type { ElementId } from "@bpim/chart-detect";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import type { PracticeSong } from "@/types/songs/practice";
import type { SongPracticeGroup } from "@/types/songs/songElements";
import { isEasier, practiceFit } from "./emphasis";
import { chartKey, getElementProfiles, type ElementProfiles, type ElementValues } from "./profiles";

/** 目立つ要素がない譜面で、代わりに選ぶ要素の数 */
const FALLBACK_ELEMENTS = 2;
const PER_LEVEL = 3;

/** 練習の対象にする要素。主な要素がなければ、その譜面で強い小節が多いものを選ぶ */
export function focusElements(values: ElementValues): ElementId[] {
  const present = SONG_ELEMENTS.filter((e) => (values[e]?.share ?? 0) > 0).sort((a, b) => values[b]!.share - values[a]!.share);
  const main = present.filter((e) => values[e]!.isMain);
  return main.length > 0 ? main : present.slice(0, FALLBACK_ELEMENTS);
}

/** その要素の練習曲を、向いている順に並べる。ほかの要素のほうが難しい曲は後ろになる */
async function rankPractice(element: ElementId, levels: readonly number[], profiles: ElementProfiles): Promise<PracticeSong[]> {
  const songs = await songElementsRepo.getPracticeSongs({ element, levels });
  return songs
    .map((song) => ({ song, fit: practiceFit(profiles.get(chartKey(song)), element) }))
    .filter(({ fit }) => fit > 0)
    .sort((a, b) => b.fit - a.fit)
    .map(({ song }) => song);
}

/** 1 つの要素の練習曲 */
export async function findPracticeSongs(element: ElementId, levels: readonly number[], limit: number): Promise<PracticeSong[]> {
  return (await rankPractice(element, levels, await getElementProfiles())).slice(0, limit);
}

/** 譜面の主な要素ごとに、同じレベル以下の練習曲をレベル別に選ぶ。同じレベルからは元の譜面より簡単な曲だけを、同じ曲は 1 度だけ出す */
export async function findPracticeForSong(song: { title: string; difficulty: string; difficultyLevel: number }, values: ElementValues, profiles: ElementProfiles): Promise<SongPracticeGroup[]> {
  const focus = focusElements(values);
  const levels = PRACTICE_LEVELS.filter((l) => l <= song.difficultyLevel).reverse();
  const key = chartKey(song);
  const ranked = await Promise.all(focus.map((element) => rankPractice(element, levels, profiles)));
  const used = new Set<number>();
  return focus.map((element, i) => {
    const songs = levels.flatMap((level) => {
      const picked = ranked[i]
        .filter((s) => s.difficultyLevel === level && !used.has(s.songId))
        .filter((s) => level < song.difficultyLevel || (chartKey(s) !== key && isEasier(element, profiles.get(chartKey(s))!, values)))
        .slice(0, PER_LEVEL);
      picked.forEach((s) => used.add(s.songId));
      return picked;
    });
    return { element, songs };
  });
}
