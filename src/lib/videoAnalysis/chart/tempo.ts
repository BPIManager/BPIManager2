import type { Tempo } from "@/types/videoAnalysis/chart";

/** 1 拍の長さ（位置の単位。4/4 の 1 小節 = 128） */
const BEAT = 32;

/** 区間の BPM の列から、位置 ↔ 時刻 の対応を作る。events は [区間の始まりの位置, BPM]（位置の昇順） */
export function buildTempo(first: number, events: [number, number][]): Tempo {
  const tempo: Tempo = { pos: [0], ms: [0], bpm: [first] };
  for (const [p, b] of events) {
    const i = tempo.pos.length - 1;
    if (p <= tempo.pos[i]!) {
      tempo.bpm[i] = b;
      continue;
    }
    tempo.ms.push(tempo.ms[i]! + ((p - tempo.pos[i]!) / BEAT) * (60000 / tempo.bpm[i]!));
    tempo.pos.push(p);
    tempo.bpm.push(b);
  }
  return tempo;
}

/** keys（昇順）のうち、v 以下で最後のものの添字（v が先頭より前なら 0） */
function segment(keys: number[], v: number): number {
  let lo = 0;
  let hi = keys.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (keys[mid]! <= v) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** 曲頭からの位置 → 時刻（ms）。曲頭より前は最初の BPM で延ばす */
export function posToMs(t: Tempo, pos: number): number {
  const i = segment(t.pos, pos);
  return t.ms[i]! + ((pos - t.pos[i]!) / BEAT) * (60000 / t.bpm[i]!);
}

/** 時刻（ms）→ 曲頭からの位置 */
export function msToPos(t: Tempo, ms: number): number {
  const i = segment(t.ms, ms);
  return t.pos[i]! + ((ms - t.ms[i]!) * t.bpm[i]! * BEAT) / 60000;
}
