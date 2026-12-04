import type { CountFrame, JudgeCounts, JudgeField, PanelReading } from "@/types/videoAnalysis/judge";
import { FIELD_KEYS } from "./digits";

/** 判定済みのノーツ数。CB = BAD + 見逃し POOR なので、空 POOR は入らない */
export const judgedCount = (c: JudgeCounts): number => c.pg + c.gr + c.gd + c.cb;

const complete = (r: PanelReading): r is JudgeCounts => FIELD_KEYS.every((k) => r[k] !== null);

const same = (a: JudgeCounts, b: JudgeCounts) => FIELD_KEYS.every((k) => a[k] === b[k]);

const ZERO: JudgeCounts = { pg: 0, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0 };

/** frames フレームのあいだに 1 つの欄が増えうる最大（1 フレームに 3 ノーツ = 毎秒 180 ノーツを上限とみなす） */
const maxStep = (frames: number) => 6 + 3 * frames;

/** a の後に b が来うるか（どの欄も減らず、経過したフレーム数でありえるだけしか増えない） */
const canFollow = (a: JudgeCounts, aFrame: number, b: JudgeCounts, bFrame: number) => {
  const limit = maxStep(bFrame - aFrame);
  return FIELD_KEYS.every((k: JudgeField) => b[k] >= a[k] && b[k] - a[k] <= limit);
};

/**
 * フレームごとの読み取りから、値が変わったフレームだけを残す。まず次の読みを捨てる
 * - FAST + SLOW ≠ GR + GD（FAST/SLOW は GREAT と GOOD にだけ付く）、1 フレームしか続かない値
 * 残った値の並びから、互いに矛盾しない（減らない・増えすぎない）並びのうち、続いたフレームの合計が最も長いものを採る。
 * 曲の前の画面を読み違えた値などを先に採っても、以降の正しい値がすべて「減った」として捨てられないようにするため
 */
export function toCountFrames(panels: PanelReading[], frameMs: ArrayLike<number>): CountFrame[] {
  // 同じ値が続いた区間（2 フレーム以上）。end はその値を最後に読んだフレーム
  type Run = { frame: number; end: number; len: number; counts: JudgeCounts };
  const runs: Run[] = [];
  let last: Run | null = null;
  for (let frame = 0; frame < panels.length; frame++) {
    const r = panels[frame]!;
    if (!complete(r) || r.fast + r.slow !== r.gr + r.gd) continue;
    if (last && same(last.counts, r)) {
      last.len++;
      last.end = frame;
    } else {
      if (last && last.len >= 2) runs.push(last);
      last = { frame, end: frame, len: 1, counts: r };
    }
  }
  if (last && last.len >= 2) runs.push(last);

  // best[i]: 区間 i で終わる、矛盾しない並びの長さの合計。from[i]: その並びの 1 つ前（-1 は曲の始まりの 0）
  const best = new Float64Array(runs.length);
  const from = new Int32Array(runs.length);
  let end = -1;
  runs.forEach((run, i) => {
    best[i] = canFollow(ZERO, 0, run.counts, run.frame) ? run.len : -Infinity;
    from[i] = -1;
    for (let j = 0; j < i; j++) {
      if (best[j]! + run.len <= best[i]! || !canFollow(runs[j]!.counts, runs[j]!.end, run.counts, run.frame)) continue;
      best[i] = best[j]! + run.len;
      from[i] = j;
    }
    if (best[i]! > -Infinity && (end < 0 || best[i]! > best[end]!)) end = i;
  });

  const chain: number[] = [];
  for (let i = end; i >= 0; i = from[i]!) chain.push(i);
  const out: CountFrame[] = [];
  let prev = ZERO;
  for (const i of chain.reverse()) {
    const { frame, counts } = runs[i]!;
    if (same(prev, counts)) continue;
    out.push({ frame, ms: frameMs[frame]!, counts });
    prev = counts;
  }
  return out;
}
