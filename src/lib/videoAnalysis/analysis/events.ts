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

/**
 * 累計の推移から、増えたフレームを数える。判定表の欄はフレームの途中で 1 つずつ書き換わることがあり、
 * 差し引きで求める累計（PR − 見逃し など）は一時的に多く出る。のちに下回る値は採らず、その後ずっと保たれる値だけで数える
 */
function settledSteps(cum: number[]): number[] {
  const settled = new Array<number>(cum.length);
  let min = Infinity;
  for (let i = cum.length - 1; i >= 0; i--) settled[i] = min = Math.min(min, Math.max(cum[i]!, 0));
  let last = 0;
  return settled.map((v) => {
    const d = Math.max(v - last, 0);
    last = Math.max(last, v);
    return d;
  });
}

/** 判定表の推移を、フレームごとの増分に分ける */
export function toEvents(frames: CountFrame[]): Events {
  const hits: HitEvent[] = [];
  const misses: MissEvent[] = [];
  const emptyPoor: number[] = [];
  const fastSlow = new Map<number, [number, number]>();
  // 見逃し POOR の累計 = CB − BAD、空 POOR の累計 = PR − 見逃し POOR
  const missSteps = settledSteps(frames.map(({ counts: c }) => c.cb - c.bd));
  const emptySteps = settledSteps(frames.map(({ counts: c }) => c.pr - (c.cb - c.bd)));
  let prev = zero();
  frames.forEach(({ frame, ms, counts }, i) => {
    const d = zero();
    for (const k of FIELD_KEYS) d[k] = counts[k] - prev[k];
    prev = counts;
    if (d.fast || d.slow) fastSlow.set(frame, [d.fast, d.slow]);
    for (let j = 0; j < missSteps[i]!; j++) misses.push({ frame, ms });
    for (let j = 0; j < emptySteps[i]!; j++) emptyPoor.push(frame);
    for (const judge of ["pg", "gr", "gd", "bd"] as const) for (let j = 0; j < d[judge]; j++) hits.push({ frame, ms, judge });
  });
  return { hits, misses, emptyPoor, fastSlow, final: prev };
}
