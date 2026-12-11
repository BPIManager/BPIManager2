import type { ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS, TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { BpiCalculator } from "@/lib/bpi";
import { chartKey, hasTendency, type ElementProfiles } from "@/lib/songElements/profiles";
import type { IBpiBasicSongData, IBpiScoreObservation } from "@/types/songs/bpi";

export type MasterSong = IBpiBasicSongData & { songId: number; title: string; difficulty: string | null; difficultyLevel: number | null };

/** userElementCache で、☆12 全曲の総合 BPI を入れておくキー */
export const TOTAL_KEY = "total";

export type ElementKey = ElementId | typeof TOTAL_KEY;

/** 要素 → そのレベルの、その要素の曲 */
export function buildElementSongs<T extends MasterSong>(songs: readonly T[], profiles: ElementProfiles, level: number = TENDENCY_LEVEL): Map<ElementId, T[]> {
  const targets = songs.filter((s) => s.difficultyLevel === level);
  return new Map(SONG_ELEMENTS.map((e) => [e, targets.filter((s) => hasTendency(profiles.get(chartKey(s))?.[e]))]));
}

/**
 * 要素ごとと、☆12 全曲の総合 BPI。どれも潜在スキルは ☆12 の全スコアから推定する。
 * @param elementSongs {@link buildElementSongs} の結果（ユーザーによらないので使い回せる）
 */
export function calculateElementBpis(
  observations: IBpiScoreObservation[],
  songs: readonly MasterSong[],
  elementSongs: Map<ElementId, MasterSong[]>,
): Map<ElementKey, number> {
  const level = songs.filter((s) => s.difficultyLevel === TENDENCY_LEVEL);
  const groups = new Map<ElementKey, MasterSong[]>([[TOTAL_KEY, level], ...elementSongs]);
  return BpiCalculator.calculateGroupTotals(observations, level, groups);
}
