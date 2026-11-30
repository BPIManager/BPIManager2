import type { Clap } from "@/types/videoAnalysis/export";

/** 0〜1 の擬似乱数（音を毎回同じにするため、種を固定する） */
function noise(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000 - 0.5;
  };
}

/** 鍵盤のハンドクラップ: 短い雑音を 3 回重ねた手拍子（高めの帯域） */
function keyClap(rate: number): Float32Array {
  const n = Math.round(rate * 0.12);
  const out = new Float32Array(n);
  const rnd = noise(7);
  let lp = 0;
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const bursts = [0, 0.009, 0.018].reduce((a, s) => a + (t >= s ? Math.exp(-(t - s) / 0.006) : 0), 0);
    const env = Math.min(bursts, 1.2) + 0.5 * Math.exp(-t / 0.035);
    const x = rnd();
    lp += 0.45 * (x - lp);
    const hp = lp - prev;
    prev = lp;
    out[i] = hp * env * 1.6;
  }
  return out;
}

/** 皿のハンドクラップ: 鍵盤と聞き分けられる、低めで音程のある打音（2 つの音を重ねた木魚のような音） */
function scratchClap(rate: number): Float32Array {
  const n = Math.round(rate * 0.09);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const env = Math.exp(-t / 0.02);
    out[i] = (0.6 * Math.sin(2 * Math.PI * 520 * t) + 0.4 * Math.sin(2 * Math.PI * 780 * t)) * env * 0.8;
  }
  return out;
}

/**
 * 音声に、ハンドクラップを足す。同じ時刻の同時押しは 1 回にまとめる（音が重なって割れないように）
 * @param claps 時刻の昇順
 */
export function createClapMixer(claps: Clap[], rate: number, volume: number, offsetMs: number) {
  const sounds = { key: keyClap(rate), scratch: scratchClap(rate) };
  const seen = new Set<string>();
  const events = claps
    .filter((c) => {
      const k = `${c.kind}:${Math.round(c.ms)}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((c) => ({ start: Math.round(((c.ms + offsetMs) / 1000) * rate), sound: sounds[c.kind] }))
    .sort((a, b) => a.start - b.start);
  let first = 0;

  /**
   * 1 チャンネル分の区間（開始の位置 from から、frames 個）に足す
   * @param data その区間の音（書き換える）
   */
  return function mix(data: Float32Array, from: number) {
    const to = from + data.length;
    while (first < events.length && events[first]!.start + events[first]!.sound.length < from) first++;
    for (let e = first; e < events.length && events[e]!.start < to; e++) {
      const { start, sound } = events[e]!;
      const a = Math.max(start, from);
      const b = Math.min(start + sound.length, to);
      for (let i = a; i < b; i++) data[i - from] = Math.max(-1, Math.min(1, data[i - from]! + sound[i - start]! * volume));
    }
  };
}
