import type { GoalDistanceInput } from "@/types/songs/goal";
import {
  isGoalAchieved,
  remainingBpiToGoal,
  remainingScoreToGoal,
} from "./progress";

export const STEP_SORT_ORDERS = [
  "added",
  "scoreNearest",
  "scoreFarthest",
  "bpiNearest",
  "bpiFarthest",
] as const;
export type StepSortOrder = (typeof STEP_SORT_ORDERS)[number];

type Distance = (step: GoalDistanceInput) => number;

/**
 * 目標までの距離順のソート値。達成済み・目標なしは、昇順・降順のどちらでも末尾になる値を返す。
 */
export const goalDistanceSortValue = (
  step: GoalDistanceInput | undefined,
  distance: Distance,
  isAsc: boolean,
): number => {
  if (!step || isGoalAchieved(step)) return isAsc ? Infinity : -Infinity;
  return distance(step);
};

const DISTANCE_BY_ORDER: Record<
  Exclude<StepSortOrder, "added">,
  { distance: Distance; isAsc: boolean }
> = {
  scoreNearest: { distance: remainingScoreToGoal, isAsc: true },
  scoreFarthest: { distance: remainingScoreToGoal, isAsc: false },
  bpiNearest: { distance: remainingBpiToGoal, isAsc: true },
  bpiFarthest: { distance: remainingBpiToGoal, isAsc: false },
};

export function sortStepsByOrder<T extends GoalDistanceInput>(
  steps: T[],
  order: StepSortOrder,
): T[] {
  if (order === "added") return steps;
  const { distance, isAsc } = DISTANCE_BY_ORDER[order];
  return [...steps].sort((a, b) => {
    const vA = goalDistanceSortValue(a, distance, isAsc);
    const vB = goalDistanceSortValue(b, distance, isAsc);
    // Infinity 同士の引き算は NaN になるため、等値を先に判定する
    if (vA === vB) return 0;
    return isAsc ? vA - vB : vB - vA;
  });
}
