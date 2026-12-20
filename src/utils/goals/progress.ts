import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { GoalDistanceInput, GoalSongStep } from "@/types/songs/goal";
import type { SongWithScore } from "@/types/songs/score";

/** 起点から終点までのどこにいるかを 0〜100 で返す */
export const journeyPct = (from: number, current: number, to: number) => {
  const span = to - from;
  if (span <= 0) return current >= to ? 100 : 0;
  return Math.min(100, Math.max(0, ((current - from) / span) * 100));
};

export const isGoalAchieved = (
  step: Pick<GoalDistanceInput, "currentExScore" | "toExScore">,
) => step.currentExScore != null && step.currentExScore >= step.toExScore;

export const countAchievedGoals = (steps: GoalSongStep[]) =>
  steps.filter(isGoalAchieved).length;

/** 目標の達成は総合BPIではなく全曲の達成で決める（一部の曲の超過だけで総合BPIが目標を超えうるため） */
export const isAllGoalsAchieved = (steps: GoalSongStep[]) =>
  steps.length > 0 && steps.every(isGoalAchieved);

/**
 * 曲ごとの進捗率。EXスコアは終盤ほど1点が重く序盤の伸びが見えないため、
 * 曲ごとのスケールが揃う BPI 空間の相対位置で出す。
 */
export const goalProgressPct = (step: GoalDistanceInput) => {
  if (isGoalAchieved(step)) return 100;
  if (step.currentBpi == null) return 0;
  return journeyPct(step.fromBpi, step.currentBpi, step.toBpi);
};

/** 曲ごとの目標の進み具合。色分けに使う */
export type GoalStage = "notStarted" | "progress" | "close" | "achieved";

/** 「あと少し」とみなす進捗率(%) */
const CLOSE_PCT = 90;

export const goalStage = (step: GoalDistanceInput): GoalStage => {
  if (isGoalAchieved(step)) return "achieved";
  const pct = goalProgressPct(step);
  if (pct >= CLOSE_PCT) return "close";
  return pct > 0 ? "progress" : "notStarted";
};

export const remainingScoreToGoal = (step: GoalDistanceInput) =>
  Math.max(0, step.toExScore - (step.currentExScore ?? 0));

export const remainingBpiToGoal = (step: GoalDistanceInput) =>
  step.currentBpi == null
    ? step.toBpi - step.fromBpi
    : Math.max(0, step.toBpi - step.currentBpi);

/** 保存済みの目標に現在のスコアを重ね、曲ごとの進捗にする */
export const buildStepProgress = (
  memo: OptimizeMemoResponse,
  currentScores: Map<number, number | null>,
  currentBpis: Map<number, number | null>,
): GoalSongStep[] =>
  (memo.reportData.steps ?? []).map((step, order) => ({
    songId: step.songId,
    title: step.title,
    difficulty: step.difficulty,
    order,
    fromExScore: step.fromExScore,
    currentExScore: currentScores.get(step.songId) ?? null,
    toExScore: step.toExScore,
    fromBpi: step.fromBpi,
    currentBpi: currentBpis.get(step.songId) ?? null,
    toBpi: step.toBpi,
  }));

/** 目標に含まれる曲だけを残し、その曲の進捗を `goal` に持たせる */
export const pickGoalSongs = (
  songs: SongWithScore[],
  steps: GoalSongStep[],
): SongWithScore[] => {
  const stepBySongId = new Map(steps.map((step) => [step.songId, step]));
  return songs.flatMap((song) => {
    const goal = stepBySongId.get(song.songId);
    return goal ? [{ ...song, goal }] : [];
  });
};
