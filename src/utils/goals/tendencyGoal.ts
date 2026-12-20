import type { OptimizationResult, OptimizationStep } from "@/types/bpi-optimizer";
import type { TendencySong } from "@/types/stats/elementTendency";
import type { PredictedScore } from "@/types/songs/tendency";

/** 予想スコアを目標にできる曲 */
export interface GoalCandidate {
  songId: number;
  title: string;
  difficulty: string;
  /** その要素の曲としての重み */
  weight: number;
  exScore: number | null;
  toExScore: number;
  /** 今のスコアとの差。未プレーは null */
  gain: number | null;
}

/** 目標にする水準。average は同じ実力の人の平均、high は 7 割幅の上端、top はさらに上 */
export type GoalLevel = "average" | "high" | "top";

export const GOAL_LEVELS: GoalLevel[] = ["average", "high", "top"];

/** 水準に応じた目標スコア */
export const targetOf = (predicted: PredictedScore, level: GoalLevel): number => (level === "high" ? predicted.high : level === "top" ? predicted.top : predicted.exScore);

/** 複数の要素の曲を 1 つにまとめる。同じ曲は要素の重みが大きいほうを残す */
export function mergeTendencySongs(lists: TendencySong[][]): TendencySong[] {
  const merged = new Map<number, TendencySong>();
  for (const song of lists.flat()) {
    const same = merged.get(song.songId);
    if (!same || song.weight > same.weight) merged.set(song.songId, song);
  }
  return [...merged.values()];
}

/** 目標スコアにまだ届いていない曲。伸びしろが大きい順で、未プレーは最後 */
export const goalCandidates = (songs: TendencySong[], level: GoalLevel = "average"): GoalCandidate[] =>
  songs
    .flatMap(({ songId, title, difficulty, weight, exScore, predicted }) => {
      if (!predicted) return [];
      const toExScore = targetOf(predicted, level);
      const gain = exScore === null ? null : toExScore - exScore;
      return gain === null || gain > 0 ? [{ songId, title, difficulty, weight, exScore, toExScore, gain }] : [];
    })
    .sort((a, b) => (b.gain ?? -1) - (a.gain ?? -1) || b.weight - a.weight);

type Target = Pick<OptimizationStep, "songId" | "toExScore">;

/** 今ある目標の曲に、新しい曲を足す。両方にある曲は高いほうの目標にする */
export function mergeGoalTargets(existing: Target[], added: Target[]): Target[] {
  const merged = new Map(existing.map(({ songId, toExScore }) => [songId, toExScore]));
  for (const { songId, toExScore } of added) merged.set(songId, Math.max(merged.get(songId) ?? 0, toExScore));
  return [...merged].map(([songId, toExScore]) => ({ songId, toExScore }));
}

/** 曲を足して計算し直した結果に、元からあった曲の作成時のスコアを引き継ぐ。伸びた分を消さないため */
export function keepGoalOrigin(result: OptimizationResult, existing: OptimizationResult): OptimizationResult {
  const before = new Map(existing.steps.map((s) => [s.songId, s]));
  const steps = result.steps.map((s) => {
    const old = before.get(s.songId);
    return old ? { ...s, fromExScore: old.fromExScore, fromBpi: old.fromBpi, isUnplayed: old.isUnplayed, exScoreGap: s.toExScore - (old.fromExScore ?? 0) } : s;
  });
  return { ...result, steps, currentTotalBpi: existing.currentTotalBpi };
}
