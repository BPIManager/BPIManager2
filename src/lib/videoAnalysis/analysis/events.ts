import type { CountFrame, JudgeCounts } from "@/types/videoAnalysis/judge";
import type { Judge } from "@/types/videoAnalysis/domain";
import { FIELD_KEYS } from "@/lib/videoAnalysis/judge/digits";

export type HitEvent = { frame: number; ms: number; judge: Exclude<Judge, "poor"> };
export type MissEvent = { frame: number; ms: number };

export type Events = {
  /** 叩いた判定（PG/GR/GD/BD）を出た順に。同じフレームの中は PG, GR, GD, BD の順 */
  hits: HitEvent[];
  /** 見逃し POOR（CB の増分のうち BAD でない分） */
  misses: MissEvent[];
  emptyPoor: number[];
  /** フレーム → [FAST の増分, SLOW の増分] */
  fastSlow: Map<number, [number, number]>;
  final: JudgeCounts;
};

const zero = (): JudgeCounts => ({ pg: 0, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0 });

/** 判定表の推移を、フレームごとの増分に分ける */
export function toEvents(frames: CountFrame[]): Events {
  const hits: HitEvent[] = [];
  const misses: MissEvent[] = [];
  const emptyPoor: number[] = [];
  const fastSlow = new Map<number, [number, number]>();
  let prev = zero();
  for (const { frame, ms, counts } of frames) {
    const d = zero();
    for (const k of FIELD_KEYS) d[k] = counts[k] - prev[k];
    prev = counts;
    if (d.fast || d.slow) fastSlow.set(frame, [d.fast, d.slow]);
    const miss = Math.max(d.cb - d.bd, 0);
    for (let i = 0; i < miss; i++) misses.push({ frame, ms });
    for (let i = 0; i < Math.max(d.pr - miss, 0); i++) emptyPoor.push(frame);
    for (const judge of ["pg", "gr", "gd", "bd"] as const) for (let i = 0; i < d[judge]; i++) hits.push({ frame, ms, judge });
  }
  return { hits, misses, emptyPoor, fastSlow, final: prev };
}
