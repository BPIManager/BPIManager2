import { RANK_TABLE, getRankDetail } from "@/constants/iidx/rankBorders";
import type { AAATableItem, GoalType } from "@/types/metrics/aaa";

/** DJ RANK。lower は B 以下、unplayed は未プレイをまとめた分 */
export type RankBreakdownKey =
  | "MAX-"
  | "AAA"
  | "AA"
  | "A"
  | "lower"
  | "unplayed";

export interface RankBreakdownEntry {
  key: RankBreakdownKey;
  count: number;
  /** 選んだ目標に届いている分か */
  achieved: boolean;
}

const KEYS: RankBreakdownKey[] = [
  "MAX-",
  "AAA",
  "AA",
  "A",
  "lower",
  "unplayed",
];

export const isGoalAchieved = (item: AAATableItem, goal: GoalType): boolean =>
  (item.targets[goal]?.diff ?? -1) >= 0;

const keyOf = ({ user, maxScore }: AAATableItem): RankBreakdownKey => {
  if (user.exScore <= 0) return "unplayed";
  const { label } = getRankDetail(user.exScore, maxScore);
  const isLower =
    RANK_TABLE.findIndex((r) => r.label === label) <
    RANK_TABLE.findIndex((r) => r.label === "A");
  return isLower ? "lower" : (label as RankBreakdownKey);
};

/** 曲数を DJ RANK ごとに数える。目標を達成した分を先に、それぞれ上のランクから並べる */
export function rankBreakdown(
  items: readonly AAATableItem[],
  goal: GoalType,
): RankBreakdownEntry[] {
  return [true, false].flatMap((achieved) => {
    const group = items.filter((i) => isGoalAchieved(i, goal) === achieved);
    return KEYS.map((key) => ({
      key,
      achieved,
      count: group.filter((i) => keyOf(i) === key).length,
    })).filter((e) => e.count > 0);
  });
}
