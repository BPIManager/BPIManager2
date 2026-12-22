import { DEFAULT_WEIGHTS, RULE_IDS, scorePattern, scoreTable, type Press, type RuleId, type Weights } from "@bpim/lane-ticket";
import { OPTION_PATTERNS } from "./playOptions";

/** songOptionBreakdowns の 1 行。RANDOM の平均的な並びと比べた EX スコアの差を、項目ごとに分けたもの（足すと songPatterns の score） */
export interface OptionBreakdownRow extends Record<RuleId, number> {
  songId: number;
  /** 1P の並び */
  pattern: string;
}

const NO_WEIGHTS = Object.fromEntries(RULE_IDS.map((r) => [r, 0])) as Weights;
const average = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** 1 つの項目の、5040 通りの平均。左手の 3 レーンも 6・7 番の 2 レーンもすべて同じ確率で出るので、表の平均の和になる */
function meanOf(presses: readonly Press[], rule: RuleId): number {
  const { left, outer } = scoreTable(presses, { weights: { ...NO_WEIGHTS, [rule]: DEFAULT_WEIGHTS[rule] } });
  return average(left) + average(outer);
}

/** オプションの評価に使う並びそれぞれの、点の内訳 */
export function optionBreakdowns(songId: number, presses: readonly Press[]): OptionBreakdownRow[] {
  const means = new Map(RULE_IDS.map((rule) => [rule, meanOf(presses, rule)]));
  return OPTION_PATTERNS.map((pattern) => {
    const { breakdown } = scorePattern(presses, pattern);
    return { songId, pattern, ...(Object.fromEntries(RULE_IDS.map((rule) => [rule, breakdown[rule] - means.get(rule)!])) as Record<RuleId, number>) };
  });
}
