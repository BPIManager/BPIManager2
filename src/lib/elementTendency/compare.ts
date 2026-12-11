import type { TendencyVerdict } from "@/types/stats/elementTendency";

/** 比べるのに必要な、☆12 全体の曲の数 */
const MIN_SONGS = 20;
/** 得意・苦手を判定するのに必要な、その傾向の曲の数 */
const MIN_VERDICT_SONGS = 5;
/** 差がばらつき（標準誤差）の何倍を超えたら得意・苦手とするか */
const VERDICT_Z = 2;
/** 得意・苦手とする差の下限（曲ごとのばらつきに対する割合）。曲が多いと、ごく小さい差でも標準誤差を超えるため */
const VERDICT_MIN_EFFECT = 0.25;
/** 1 曲だけ極端に低いスコアに引きずられないよう、曲ごとの差をこの倍率で頭打ちにする */
const MAX_DEVIATION = 3;

const average = (values: readonly number[]): number | null => (values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : null);

interface WeightedBpi {
  bpi: number;
  weight: number;
}

const sumOf = (values: readonly number[]) => values.reduce((sum, v) => sum + v, 0);

const weightedAverage = (rows: readonly WeightedBpi[], value: (bpi: number) => number): number => sumOf(rows.map((r) => r.weight * value(r.bpi))) / sumOf(rows.map((r) => r.weight));

/**
 * その傾向の曲の単曲 BPI の平均を、☆12 全体の平均と比べる。単曲 BPI は譜面ごとの mu・sigma からのずれなので、譜面の難しさは除かれている。
 * @param own その傾向の曲の単曲 BPI と、曲の重み
 * @param all ☆12 全体の単曲 BPI
 */
export function compareBpi(own: readonly WeightedBpi[], all: readonly number[]): { bpiGap: number | null; verdict: TendencyVerdict | null } {
  const mean = average(all);
  if (own.length === 0 || mean === null || all.length < MIN_SONGS) return { bpiGap: null, verdict: null };
  const bpiGap = weightedAverage(own, (v) => v) - mean;
  if (own.length < MIN_VERDICT_SONGS) return { bpiGap, verdict: null };
  const sd = Math.sqrt(average(all.map((v) => (v - mean) ** 2))!);
  if (sd === 0) return { bpiGap, verdict: "even" };
  const effect = weightedAverage(own, (v) => Math.min(Math.max((v - mean) / sd, -MAX_DEVIATION), MAX_DEVIATION));
  // 重みがかたよっているほど、実質の曲数は少ない
  const size = sumOf(own.map((r) => r.weight)) ** 2 / sumOf(own.map((r) => r.weight ** 2));
  const clear = Math.abs(effect) >= VERDICT_MIN_EFFECT && Math.abs(effect) * Math.sqrt(size) >= VERDICT_Z;
  return { bpiGap, verdict: !clear ? "even" : effect > 0 ? "strong" : "weak" };
}
