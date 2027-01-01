import type { PlaySideKey } from "@/types/songs/playOptions";
import { average, type Shape, SHAPES } from "./shapes";

/** 見て判別できる条件。key = 1 つの鍵盤がどちらの手か、pair = 2 つの鍵盤が同じ手か */
export type Condition = { kind: "key"; lane: number; onScratchHand: boolean } | { kind: "pair"; lanes: [number, number]; sameHand: boolean };

const LANES = [1, 2, 3, 4, 5, 6, 7];
export const LANE_COMBOS: readonly [number, number][] = LANES.flatMap((a) => LANES.filter((b) => b > a).map((b): [number, number] => [a, b]));

const onScratch = (s: Shape, lane: number) => s.scratchHand.includes(lane);

export function matches(s: Shape, c: Condition): boolean {
  return c.kind === "key" ? onScratch(s, c.lane) === c.onScratchHand : (onScratch(s, c.lanes[0]) === onScratch(s, c.lanes[1])) === c.sameHand;
}

const CONDITIONS: readonly Condition[] = [
  ...LANES.flatMap((lane) => [true, false].map((onScratchHand): Condition => ({ kind: "key", lane, onScratchHand }))),
  ...LANE_COMBOS.flatMap((lanes) => [true, false].map((sameHand): Condition => ({ kind: "pair", lanes, sameHand }))),
];

export const lanesIn = (c: Condition) => (c.kind === "key" ? [c.lane] : [...c.lanes]);

export function describeCondition(c: Condition, side: PlaySideKey): string {
  if (c.kind === "pair") return `${c.lanes[0]}と${c.lanes[1]}が${c.sameHand ? "同じ手" : "別の手"}`;
  return `${c.lane}が${c.onScratchHand === (side === "1P") ? "左手" : "右手"}`;
}

export interface ConditionResult {
  conditions: Condition[];
  /** RANDOM でこの条件を満たす確率 */
  chance: number;
  /** 満たしたときに当たりである確率 */
  hitRate: number;
  /** 満たしたときの平均的な点（平均的な RANDOM との差） */
  gain: number;
}

export function evaluateConditions(conditions: Condition[], gains: readonly number[], hits: readonly boolean[]): ConditionResult {
  const at = SHAPES.flatMap((s, i) => (conditions.every((c) => matches(s, c)) ? [i] : []));
  return {
    conditions,
    chance: at.length / SHAPES.length,
    hitRate: average(at.map((i) => (hits[i] ? 1 : 0))),
    gain: average(at.map((i) => gains[i]!)),
  };
}

/** 条件 1 つずつの効き方を、当たり率が上がる順に返す */
export function rankSingleConditions(gains: readonly number[], hits: readonly boolean[]): ConditionResult[] {
  return CONDITIONS.map((c) => evaluateConditions([c], gains, hits)).sort((a, b) => b.hitRate - a.hitRate || b.gain - a.gain);
}

const MAX_CONDITIONS = 3;
/** これより出にくい条件は、待つ基準として厳しすぎる */
const MIN_CHANCE = 0.04;

/** 緩い → 厳しい の順に、条件を 1 つずつ足した当たりの見分け方。足しても当たり率か平均の点が上がらなくなったら止める */
export function buildLadder(gains: readonly number[], hits: readonly boolean[]): ConditionResult[] {
  const ladder: ConditionResult[] = [];
  let current = evaluateConditions([], gains, hits);
  while (ladder.length < MAX_CONDITIONS) {
    const base = current;
    // 当たり率の上がり幅と、残る確率の両方が大きいものを選ぶ
    const merit = (r: ConditionResult) => (r.hitRate - base.hitRate) * Math.sqrt(r.chance);
    const next = CONDITIONS.map((c) => evaluateConditions([...base.conditions, c], gains, hits))
      .filter((r) => r.chance >= MIN_CHANCE && r.chance < base.chance - 1e-9 && r.hitRate > base.hitRate + 1e-9 && r.gain > base.gain + 1e-9)
      .sort((a, b) => merit(b) - merit(a) || b.gain - a.gain)[0];
    if (!next) break;
    ladder.push(next);
    current = next;
  }
  return ladder;
}
