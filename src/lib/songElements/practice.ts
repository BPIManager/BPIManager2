import type { ElementId } from "@bpim/chart-detect";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import type { PracticeSong } from "@/types/songs/practice";
import type { SongPracticeGroup } from "@/types/songs/songElements";
import { chartKey, type ElementProfiles, type ElementValues } from "./profiles";

/** 目立つ要素がない譜面で、代わりに選ぶ要素の数 */
const FALLBACK_ELEMENTS = 2;
const CANDIDATES = 40;
/** 同じレベルの候補は、元の譜面より簡単な曲に絞り込むので多めに取る */
const SAME_LEVEL_CANDIDATES = 200;
const PER_LEVEL = 3;
/** ほかの主な要素も入っている曲を優先する度合い */
const OTHER_WEIGHT = 0.3;

/** 練習の対象にする要素。主な要素がなければ、その譜面で強い小節が多いものを選ぶ */
export function focusElements(values: ElementValues): ElementId[] {
  const present = SONG_ELEMENTS.filter((e) => (values[e]?.share ?? 0) > 0).sort((a, b) => values[b]!.share - values[a]!.share);
  const main = present.filter((e) => values[e]!.isMain);
  return main.length > 0 ? main : present.slice(0, FALLBACK_ELEMENTS);
}

/** 候補を、その要素の強さと、ほかの対象の要素も入っているかで並べ直す */
export function rankPractice(element: ElementId, focus: readonly ElementId[], candidates: PracticeSong[], profiles: ElementProfiles): PracticeSong[] {
  const score = (s: PracticeSong) => {
    const values = profiles.get(chartKey(s));
    const others = focus.filter((e) => e !== element).reduce((sum, e) => sum + (values?.[e]?.strength ?? 0), 0);
    return s.strength + OTHER_WEIGHT * others;
  };
  return candidates.map((s) => ({ s, score: score(s) })).sort((a, b) => b.score - a.score).map(({ s }) => s);
}

/** 対象の要素がどれも、元の譜面より弱いか */
export const isEasier = (focus: readonly ElementId[], values: ElementValues | undefined, base: ElementValues): boolean =>
  focus.every((e) => (values?.[e]?.average ?? 0) < (base[e]?.average ?? 0) && (values?.[e]?.share ?? 0) <= (base[e]?.share ?? 0));

/** 譜面の主な要素ごとに、同じレベル以下の練習曲をレベル別に選ぶ。同じレベルからは元の譜面より簡単な曲だけを、同じ曲は 1 度だけ出す */
export async function findPracticeForSong(song: { title: string; difficulty: string; difficultyLevel: number }, values: ElementValues, profiles: ElementProfiles): Promise<SongPracticeGroup[]> {
  const focus = focusElements(values);
  const levels = PRACTICE_LEVELS.filter((l) => l <= song.difficultyLevel).reverse();
  const key = chartKey(song);
  const pick = async (element: ElementId, level: number) => {
    if (level < song.difficultyLevel) return songElementsRepo.getPracticeSongs({ element, levels: [level], limit: CANDIDATES });
    const same = await songElementsRepo.getPracticeSongs({ element, levels: [level], limit: SAME_LEVEL_CANDIDATES, maxStrength: values[element]!.strength });
    return same.filter((s) => chartKey(s) !== key && isEasier(focus, profiles.get(chartKey(s)), values));
  };
  const candidates = await Promise.all(focus.map((element) => Promise.all(levels.map((level) => pick(element, level)))));
  const used = new Set<number>();
  return focus.map((element, i) => {
    const songs = candidates[i].flatMap((list) => {
      const picked = rankPractice(element, focus, list, profiles)
        .filter((s) => !used.has(s.songId))
        .slice(0, PER_LEVEL);
      picked.forEach((s) => used.add(s.songId));
      return picked;
    });
    return { element, songs };
  });
}
