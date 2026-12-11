import { tOf } from "@bpim/bpicalc";
import { NEW_BPI_RESIDUAL_RMSE } from "@/constants/iidx/newBpi/modelConstants";

/** 予想の対象になる譜面 */
export interface SkillSong {
  songId: number;
  notes: number;
  mu: number;
  sigma: number;
  residualVar: number | null;
}

export interface SkillObservation {
  songId: number;
  exScore: number;
  weight: number;
}

/** songId → 特徴量。どの列も、曲全体で平均 0・標準偏差 1 */
export type SkillFeatures = Map<number, number[]>;

/** プレイヤーの実力。先頭が全体、残りは特徴量ごとの得意・不得意（z 尺度） */
export interface SkillModel {
  theta: number[];
  /** 曲ごとのばらつきに対する、このプレイヤーのばらつきの倍率 */
  spread: number;
}

/** これより低いスコアレートの記録は、途中でやめたものとみなして推定に使わない */
const MIN_SCORE_RATE = 0.5;

/**
 * 特徴量の得意・不得意の事前分布の標準偏差（z 尺度）。小さいほど平均的な傾向に寄せる。
 * ver.33 の ☆12 のスコアを 5 分割で検証し、予想の誤差が最小になった値。
 */
const FEATURE_PRIOR_SD = 0.05;

/** スコアが少ないと残差が 0 に近づくので、ばらつきの倍率に下限を置く */
const MIN_SPREAD = 0.4;

const varianceOf = (s: SkillSong) => s.residualVar ?? NEW_BPI_RESIDUAL_RMSE ** 2;

/** 列ごとに、平均 0・標準偏差 1 にそろえる */
export function standardize(rows: Map<number, number[]>): SkillFeatures {
  const list = [...rows.values()];
  const width = list[0]?.length ?? 0;
  const stats = Array.from({ length: width }, (_, k) => {
    const mean = list.reduce((sum, r) => sum + r[k], 0) / list.length;
    const sd = Math.sqrt(list.reduce((sum, r) => sum + (r[k] - mean) ** 2, 0) / list.length);
    return { mean, sd };
  });
  return new Map([...rows].map(([id, r]) => [id, r.map((x, k) => (stats[k].sd > 0 ? (x - stats[k].mean) / stats[k].sd : 0))]));
}

/** 対称正定値の連立一次方程式 Ax = b を解く（ガウスの消去法） */
export function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[pivot][i])) pivot = r;
    [m[i], m[pivot]] = [m[pivot], m[i]];
    for (let r = i + 1; r < n; r++) {
      const f = m[r][i] / m[i][i];
      for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let v = m[i][n];
    for (let c = i + 1; c < n; c++) v -= m[i][c] * x[c];
    x[i] = v / m[i][i];
  }
  return x;
}

const predictZ = (theta: number[], x: number[]) => x.reduce((sum, v, k) => sum + v * theta[k + 1], theta[0]);

/**
 * スコアから実力を推定する（正則化つき最小二乗。全体の実力は標準偏差 1、特徴量は FEATURE_PRIOR_SD の事前分布）。
 * @returns 使えるスコアが 1 つもなければ null
 */
export function fitSkill(observations: SkillObservation[], songs: Map<number, SkillSong>, features: SkillFeatures): SkillModel | null {
  const used = observations.flatMap((o) => {
    const song = songs.get(o.songId);
    const x = features.get(o.songId);
    if (!song || !x || o.exScore < song.notes * 2 * MIN_SCORE_RATE) return [];
    const variance = varianceOf(song);
    return [{ x, y: tOf(o.exScore, song.notes * 2) - song.mu, sigma: song.sigma, weight: o.weight, w: o.weight / variance }];
  });
  if (used.length === 0) return null;
  const size = used[0].x.length + 1;
  const a = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => (i !== j ? 0 : i === 0 ? 1 : 1 / FEATURE_PRIOR_SD ** 2)));
  const b = new Array<number>(size).fill(0);
  for (const { x, y, sigma, w } of used) {
    const row = [sigma, ...x.map((v) => v * sigma)];
    for (let i = 0; i < size; i++) {
      b[i] += w * row[i] * y;
      for (let j = 0; j < size; j++) a[i][j] += w * row[i] * row[j];
    }
  }
  const theta = solve(a, b);
  const totalWeight = used.reduce((sum, u) => sum + u.weight, 0);
  const unexplained = used.reduce((sum, u) => sum + u.w * (u.y - u.sigma * predictZ(theta, u.x)) ** 2, 0);
  return { theta, spread: Math.max(Math.sqrt(unexplained / totalWeight), MIN_SPREAD) };
}

/**
 * 実力から見込まれるスコアと、その幅。
 * @param shift 見込みからずらす量（このプレイヤーのばらつき単位）
 */
export function predictScore(model: SkillModel, song: SkillSong, x: number[], shift = 0) {
  const max = song.notes * 2;
  const sd = model.spread * Math.sqrt(varianceOf(song));
  const t = song.mu + song.sigma * predictZ(model.theta, x) + shift * sd;
  const at = (v: number) => Math.min(Math.max(max - Math.exp(-v), 0), max);
  return { exScore: at(t), low: at(t - sd), high: at(t + sd) };
}

/** 見込みからのずれ（このプレイヤーのばらつき単位） */
export function residualOf(model: SkillModel, song: SkillSong, x: number[], exScore: number): number {
  const t = song.mu + song.sigma * predictZ(model.theta, x);
  return (tOf(exScore, song.notes * 2) - t) / (model.spread * Math.sqrt(varianceOf(song)) || 1);
}
