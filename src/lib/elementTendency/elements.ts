import type { ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS, TENDENCY_LEVEL } from "@/constants/iidx/songElements";
import { BpiCalculator } from "@/lib/bpi";
import { tendencyWeight } from "@/lib/songElements/emphasis";
import { chartKey, type ElementProfiles } from "@/lib/songElements/profiles";
import type { IBpiBasicSongData, IBpiScoreObservation } from "@/types/songs/bpi";

export type MasterSong = IBpiBasicSongData & { songId: number; title: string; difficulty: string | null; difficultyLevel: number | null };

/** 要素の曲に付ける重み。その要素がスコアを左右する曲ほど大きい */
export type Weighted<T> = T & { weight: number };

/** 要素 → そのレベルの、その要素の曲 */
export function buildElementSongs<T extends MasterSong>(songs: readonly T[], profiles: ElementProfiles, level: number = TENDENCY_LEVEL): Map<ElementId, Weighted<T>[]> {
  const targets = songs.filter((s) => s.difficultyLevel === level);
  return new Map(
    SONG_ELEMENTS.map((e) => [
      e,
      targets.flatMap((s) => {
        const weight = tendencyWeight(profiles.get(chartKey(s)), e);
        return weight > 0 ? [{ ...s, weight }] : [];
      }),
    ]),
  );
}

/**
 * 要素ごとの総合 BPI。曲の重みを付けて平均する。どれも潜在スキルは ☆12 の全スコアから推定する。
 * @param elementSongs {@link buildElementSongs} の結果（ユーザーによらないので使い回せる）
 */
export function calculateElementBpis(
  observations: IBpiScoreObservation[],
  songs: readonly MasterSong[],
  elementSongs: Map<ElementId, Weighted<MasterSong>[]>,
  level: number = TENDENCY_LEVEL,
): Map<ElementId, number> {
  return BpiCalculator.calculateGroupTotals(observations, songsOfLevel(songs, level), elementSongs);
}

/** その要素の曲が、要素ごとの総合 BPI にどれだけ貢献しているか */
export const calculateElementContributions = (observations: IBpiScoreObservation[], songs: readonly MasterSong[], elementSongs: Weighted<MasterSong>[], level: number = TENDENCY_LEVEL) =>
  BpiCalculator.calculateContributions(observations, songsOfLevel(songs, level), elementSongs);

const songsOfLevel = (songs: readonly MasterSong[], level: number) => songs.filter((s) => s.difficultyLevel === level);
