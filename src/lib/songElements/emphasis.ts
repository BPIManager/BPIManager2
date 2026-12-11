import type { ElementId } from "@bpim/chart-detect";
import { MIN_SHARE, MIN_SHARE_BY_ELEMENT, SONG_ELEMENTS } from "@/constants/iidx/songElements";
import type { ElementValue, ElementValues } from "./profiles";

/** 強い要素ほど、スコアを左右する度合いが急に大きくなるとみなす */
const POWER = 4;
/** 練習曲では、強さより、その要素に絞られているかを重く見る */
const PRACTICE_POWER = 2;
/** その要素の曲として数える値の下限 */
const TENDENCY_MIN = 0.08;
/** 練習曲に出す強さの下限 */
const PRACTICE_MIN_STRENGTH = 0.3;

/** 全曲の中での強さ（0〜1）。一瞬だけ強い曲が高くならないよう、曲全体の平均も合わせて見る */
const strengthOf = (v: ElementValue | undefined): number => (v ? Math.sqrt(v.strength * v.average) / 100 : 0);

/** 譜面全体の難しさ。強い要素が多いほど大きい */
export const totalLoad = (values: ElementValues): number => SONG_ELEMENTS.reduce((sum, e) => sum + strengthOf(values[e]) ** POWER, 0);

/** その譜面のスコアを、その要素がどれだけ左右するか（0〜1。1 ならその要素だけの譜面） */
function dominance(values: ElementValues, element: ElementId): number {
  const total = totalLoad(values);
  return total > 0 ? strengthOf(values[element]) ** POWER / total : 0;
}

const isPresent = (values: ElementValues, element: ElementId): boolean => (values[element]?.share ?? 0) >= (MIN_SHARE_BY_ELEMENT[element] ?? MIN_SHARE);

/** その要素の曲として数える重み（1 以上）。譜面の中での重要さと、全曲の中での強さの積で決める。対象外なら 0 */
export function tendencyWeight(values: ElementValues | undefined, element: ElementId): number {
  if (!values || !isPresent(values, element)) return 0;
  const value = dominance(values, element) * strengthOf(values[element]) ** POWER;
  return value >= TENDENCY_MIN ? Math.sqrt(value / TENDENCY_MIN) : 0;
}

/** 練習曲としての向き。その要素に絞られ、しかも強い譜面ほど大きい。向かなければ 0 */
export function practiceFit(values: ElementValues | undefined, element: ElementId): number {
  if (!values || !isPresent(values, element)) return 0;
  const strength = strengthOf(values[element]);
  return strength >= PRACTICE_MIN_STRENGTH ? dominance(values, element) * strength ** PRACTICE_POWER : 0;
}

/** 元の譜面より、その要素も全体も簡単か */
export const isEasier = (element: ElementId, values: ElementValues, base: ElementValues): boolean =>
  strengthOf(values[element]) <= strengthOf(base[element]) && totalLoad(values) < totalLoad(base);
