import type { ElementId } from "@bpim/chart-detect";

/** 見本の譜面の 1 つの位置。at と to は 16 分を 1 とした位置、lanes は 0 = 皿・1〜7 = 鍵盤。to があれば CN */
export interface PatternNote {
  at: number;
  lanes: number[];
  to?: number;
}

/** 見本の譜面の長さ（16 分の数）。終わりまで来たら頭へ戻る */
export const PATTERN_LENGTH = 16;

const lanesOf = (s: string) => [...s].map(Number);

/** 空白区切りの並びを、step ずつ置く。「-」は休み */
const row = (s: string, step = 1, from = 0): PatternNote[] => s.split(" ").flatMap((lanes, i) => (lanes === "-" ? [] : [{ at: from + i * step, lanes: lanesOf(lanes) }]));

const hold = (lane: number, at: number, to: number): PatternNote => ({ at, to, lanes: [lane] });

/** 要素を代表する、短い譜面 */
export const ELEMENT_PATTERNS: Partial<Record<ElementId, PatternNote[]>> = {
  density: row("15 3 27 46 1 357 24 6 13 57 2 46 17 35 4 26"),
  speed: row("1 5 3 7 2 6 4 1 6 3 5 2 7 4 1 5"),
  midSpeed: row("2 6 3 7 1 5 4 2 6 3 5 1 7 4 2 6"),
  chord: row("1357 - 246 - 1346 - 2357 - 1267 - 3457 - 1256 - 2467 -"),
  gachi: row("14 26 37 15 24 67 13 56 27 14 35 17 26 45 13 27"),
  scratch: row("05 - 0 - 03 - 0 - 06 0 - 0 02 0 0 0"),
  scratchMix: row("01 4 06 2 03 5 07 4 02 6 01 5 04 3 07 2"),
  jack: row("4 4 4 4 27 27 27 27 15 15 15 15 36 36 36 36"),
  axis: row("1 4 1 6 1 3 1 5 1 7 1 4 1 6 1 3"),
  trill: row("2 4 2 4 2 4 2 4 5 7 5 7 5 7 5 7"),
  denim: row("13 57 13 57 13 57 13 57 24 67 24 67 24 67 24 67"),
  stairs: row("1 2 3 4 5 6 7 - 7 6 5 4 3 2 1 -"),
  doubleStairs: row("13 24 35 46 57 46 35 24 13 24 35 46 57 46 35 24"),
  charge: [hold(1, 0, 7), ...row("- 4 - 6 3 5 -"), hold(7, 8, 15), ...row("- 4 - 2 5 3 -", 1, 8)],
  zure: row("1 3 2 4 1 3 2 4", 2).flatMap(({ at, lanes: [lane] }) => [{ at, lanes: [lane] }, { at: at + 0.6, lanes: [lane + 3] }]),
  delay: [...row("1 3 5 7 2 4 6 1 3 5 7", 0.62), ...row("7 5 3 6 4 2 5 3 1", 0.5, 7.2), ...row("2 4 6 3 5 7", 0.7, 12)],
  soflan: [...row("1 4 7", 2.6), ...row("2 5 3 6 4 1 7 3 5 2 6 4", 0.7, 7.6)],
};
