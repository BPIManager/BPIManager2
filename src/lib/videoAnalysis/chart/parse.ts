import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import { runPage } from "./script";
import { decodeSharp } from "./sharp";

/** textage の内部単位での 4/4 の小節長 */
const LNDEF = 384;

/** 難易度 → ページ内で真になるフラグ（SP の k は常に真） */
const FLAGS: Record<Difficulty, string[]> = {
  BEGINNER: ["l", "g"],
  NORMAL: ["l", "hps"],
  HYPER: ["hps"],
  ANOTHER: ["a"],
  LEGGENDARIA: ["a", "kuro"],
};

/** URL の 2 文字目の難易度記号 */
export const DIFFICULTY_CODE: Record<Difficulty, string> = { BEGINNER: "B", NORMAL: "N", HYPER: "H", ANOTHER: "A", LEGGENDARIA: "X" };

/**
 * 1 小節の文字列を [位置, レーン] に分ける（textage の bars_() の通常形式と同じ計算）。
 * 16 進 2 文字 = 1 区切り（ビット 0 = 皿、1〜7 = 鍵盤）。"x" + 長さ 3 桁 で始まるものは "@NN" で NN 区切り飛ばす
 */
export function decodeMeasure(s: string, nbar: number, ln = LNDEF): [number, number][] {
  if (s.startsWith("#")) return decodeSharp(s, ln);
  let length = s.length;
  let p = 0;
  if (s.startsWith("x")) {
    length = parseInt(s.slice(1, 4), 16);
    p = 4;
  }
  const out: [number, number][] = [];
  let div = 0;
  while (p < s.length) {
    while (s[p] === "@") {
      div += parseInt(s.slice(p + 1, p + 3), 16) * 2;
      p += 3;
    }
    if (p >= s.length) break;
    const y = parseInt(s.slice(p, p + 2), 16);
    const pos = Math.floor((nbar * div) / length);
    for (let j = 0; j < 8 && y >> j; j++) if ((y >> j) & 1) out.push([pos, j]);
    p += 2;
    div += 2;
  }
  return out;
}

/** 譜面ページの HTML（Shift_JIS を復号したもの）から、SP の譜面を読む */
export function parseChart(html: string, difficulty: Difficulty): Chart {
  const env = runPage(html, new Set(["k", ...FLAGS[difficulty]]));
  const measureCount = Number(env.vars.get("measure") ?? 0);
  // 小節長の既定（3/4 の曲などは LNDEF=288 のようにページで変える）
  const lnDefault = Number(env.vars.get("LNDEF") ?? LNDEF) || LNDEF;
  const measureLens: Record<number, number> = {};
  const raw: [number, number, number][] = [];
  for (let n = 0; n <= measureCount; n++) {
    const lnRaw = Number(env.ln.get(n) ?? lnDefault);
    const ln = Number.isFinite(lnRaw) && lnRaw > 0 ? lnRaw : lnDefault;
    const nbar = Math.max(Math.ceil(ln / 3), 4);
    measureLens[n + env.gap] = Math.floor(ln / 3);
    // CN は始点と終点（離す所）をそれぞれ 1 ノーツとして数える。終点は始点 + 長さ - 1
    for (const [z, p, h, f] of env.cn.get(n) ?? []) {
      const lanes = z < 10 ? [z] : [z % 10, Math.floor(z / 10)];
      for (const lane of lanes) {
        if (f & 1) raw.push([n + env.gap, p, lane]);
        if (f & 2) raw.push([n + env.gap, p + h - 1, lane]);
      }
    }
    const s = env.sp.get(n);
    if (!s) continue;
    for (const [pos, lane] of decodeMeasure(s, nbar, ln)) raw.push([n + env.gap, pos, lane]);
  }
  raw.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const bpm = String(env.vars.get("bpm") ?? "");
  const starts = measureStarts(measureLens);
  const toMs = timeline(starts, bpm, env.tc, env.gap);
  const notes: Note[] = raw.map(([measure, pos, lane], i) => ({ index: i + 1, measure, pos, lane, ms: toMs(starts[measure]! + pos) }));
  const measureMs: Record<number, number> = {};
  for (const m of Object.keys(starts).map(Number)) measureMs[m] = toMs(starts[m]!);
  return {
    title: String(env.vars.get("title") ?? ""),
    artist: String(env.vars.get("artist") ?? ""),
    bpm,
    notesDeclared: Number(env.vars.get("notes") ?? 0),
    measureLens,
    measureMs,
    notes,
  };
}

/**
 * 曲頭からの位置（1 拍 = 32）→ 時刻（ms）。BPM の変わり目（tc）があれば、区間ごとの BPM で積み上げる。
 * 最初の変わり目までは、ページの bpm の最初の数（"150〜160" なら 150）を使う
 */
function timeline(starts: Record<number, number>, bpm: string, tc: Map<number, string[]>, gap: number): (abs: number) => number {
  const first = Number(bpm.match(/\d+(\.\d+)?/)?.[0] ?? 120) || 120;
  const events: [number, number][] = [];
  for (const [n, list] of tc)
    for (const c of list) {
      const b = Number(c.slice(0, 3).trim());
      const p = Number(c.slice(3) || 0);
      const start = starts[n + gap];
      if (b > 0 && start !== undefined) events.push([start + p, b]);
    }
  events.sort((a, b) => a[0] - b[0]);
  return (abs: number) => {
    let t = 0;
    let at = 0;
    let cur = first;
    for (const [p, b] of events) {
      if (p >= abs) break;
      t += ((p - at) / 32) * (60000 / cur);
      at = p;
      cur = b;
    }
    return t + ((abs - at) / 32) * (60000 / cur);
  };
}

/** 小節番号 → 曲頭からの位置（1 拍 = 32） */
function measureStarts(lens: Record<number, number>): Record<number, number> {
  const out: Record<number, number> = {};
  let acc = 0;
  for (const m of Object.keys(lens).map(Number).sort((a, b) => a - b)) {
    out[m] = acc;
    acc += lens[m]!;
  }
  return out;
}
