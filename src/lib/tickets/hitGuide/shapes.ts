import { LANE_PAIRS, LEFT_SETS, type ScoreTable } from "@bpim/lane-ticket";
import { HIT_RATIO } from "@/lib/tickets/playOptions";
import type { PlaySideKey } from "@/types/songs/playOptions";

/** 配置の型。点は「皿側の手に来る 3 鍵」と「反対の手の外側 2 鍵」だけで決まり、どの型も RANDOM で同じ確率（1/210）で出る */
export interface Shape {
  /** 皿側の手（1P は左手の 1〜3 番、2P は右手の 5〜7 番）に来る鍵盤 */
  scratchHand: number[];
  /** 反対の手の、皿からいちばん遠い 2 つ（1P は 6・7 番、2P は 1・2 番）に来る鍵盤 */
  outer: number[];
  /** 反対の手の残り 2 つ */
  inner: number[];
  /** ScoreTable の添字 */
  leftIndex: number;
  outerIndex: number;
}

const lanesOf = (mask: number) => [1, 2, 3, 4, 5, 6, 7].filter((l) => (mask >> (l - 1)) & 1);

export const SHAPES: readonly Shape[] = LEFT_SETS.flatMap((left, leftIndex) =>
  LANE_PAIRS.flatMap((outer, outerIndex) =>
    left & outer ? [] : [{ scratchHand: lanesOf(left), outer: lanesOf(outer), inner: lanesOf(127 & ~left & ~outer), leftIndex, outerIndex }],
  ),
);

export const average = (xs: readonly number[]) => (xs.length === 0 ? 0 : xs.reduce((s, x) => s + x, 0) / xs.length);

/** 型ごとの点。平均的な RANDOM（全体の平均）を 0 とする */
export function gainsOf(table: ScoreTable): number[] {
  const scores = SHAPES.map((s) => table.left[s.leftIndex]! + table.outer[s.outerIndex]!);
  const mean = average(scores);
  return scores.map((s) => s - mean);
}

/** 型の代表の並び（1P で見た並び） */
export const patternOf1P = (s: Shape) => [...s.scratchHand, ...s.inner, ...s.outer].join("");

/** 保存してある並びの点から、型ごとの点を作る。足りない並びがあれば null */
export function gainsFromPatterns(scores: ReadonlyMap<string, number>): number[] | null {
  const gains = SHAPES.map((s) => scores.get(patternOf1P(s)));
  return gains.every((g) => g !== undefined) ? gains : null;
}

/** 当たり（上位 10%）の型か。同点が多くて上位 10% に収まる型がなければ、いちばん良い型を当たりとする */
export function hitFlags(gains: readonly number[]): { hits: boolean[]; topRatios: number[] } {
  // 足す順の違いで同点がわずかにずれるのを吸収する
  const topRatios = gains.map((g) => gains.filter((x) => x >= g - 1e-9).length / gains.length);
  const limit = Math.max(HIT_RATIO, Math.min(...topRatios));
  return { hits: topRatios.map((r) => r <= limit), topRatios };
}

/** 型を、そのサイドの画面での見え方にする */
export function describeShape(s: Shape, side: PlaySideKey) {
  const other = [...s.inner, ...s.outer].sort((a, b) => a - b);
  const pattern = patternOf1P(s);
  return {
    leftHand: side === "1P" ? s.scratchHand : other,
    rightHand: side === "1P" ? other : s.scratchHand,
    outerKeys: s.outer,
    example: side === "1P" ? pattern : [...pattern].reverse().join(""),
  };
}
