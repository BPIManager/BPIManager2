import type { CountFrame, JudgeCounts, JudgeField, PanelReading } from "@/types/videoAnalysis/judge";
import { FIELD_KEYS } from "./digits";

/** 判定済みのノーツ数。CB = BAD + 見逃し POOR なので、空 POOR は入らない */
export const judgedCount = (c: JudgeCounts): number => c.pg + c.gr + c.gd + c.cb;

const complete = (r: PanelReading): r is JudgeCounts => FIELD_KEYS.every((k) => r[k] !== null);

const same = (a: JudgeCounts, b: JudgeCounts) => FIELD_KEYS.every((k) => a[k] === b[k]);

/**
 * フレームごとの読み取りから、値が変わったフレームだけを残す。読み違いは次の規則で捨てる
 * - FAST + SLOW = GR + GD（FAST/SLOW は GREAT と GOOD にだけ付く）
 * - 次のフレームも同じ値（1 フレームだけの値は読み違い）
 * - どの欄も減らない
 * - 前に採った値から、経過したフレーム数ではありえないほど増えない（桁の読み違いを 2 フレーム続けて採ると、
 *   以降の正しい値がすべて「減った」ことになって捨てられるため）
 */
export function toCountFrames(panels: PanelReading[], frameMs: ArrayLike<number>): CountFrame[] {
  const ok: { frame: number; counts: JudgeCounts }[] = [];
  panels.forEach((r, frame) => {
    if (complete(r) && r.fast + r.slow === r.gr + r.gd) ok.push({ frame, counts: r });
  });
  const out: CountFrame[] = [];
  let prev: JudgeCounts = { pg: 0, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0 };
  let prevFrame = 0;
  for (let i = 0; i < ok.length - 1; i++) {
    const { frame, counts } = ok[i]!;
    if (!same(ok[i + 1]!.counts, counts)) continue;
    if (FIELD_KEYS.some((k: JudgeField) => counts[k] < prev[k])) continue;
    if (same(prev, counts)) continue;
    if (FIELD_KEYS.some((k: JudgeField) => counts[k] - prev[k] > maxStep(frame - prevFrame))) continue;
    out.push({ frame, ms: frameMs[frame]!, counts });
    prev = counts;
    prevFrame = frame;
  }
  return out;
}

/** frames フレームのあいだに 1 つの欄が増えうる最大（1 フレームに 3 ノーツ = 毎秒 180 ノーツを上限とみなす） */
const maxStep = (frames: number) => 6 + 3 * frames;
