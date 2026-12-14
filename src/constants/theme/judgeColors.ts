import type { Judge, Timing } from "@/types/videoAnalysis/domain";

/**
 * 動画分析の判定と FAST/SLOW の色（ゲームの表示に合わせた、テーマに依らない色）。
 * 書き出す動画の印（src/lib/videoAnalysis/export/palette.ts）と同じ系統の色にする
 */
export const JUDGE_TEXT: Record<Judge, string> = {
  pg: "text-slate-200",
  gr: "text-amber-300",
  gd: "text-green-400",
  bd: "text-orange-400",
  poor: "text-pink-500",
};

export const JUDGE_TEXT_COLOR = {
  pg: "slate-200",
  gr: "amber-300",
  gd: "green-400",
  bd: "orange-400",
  poor: "pink-500",
} as const satisfies Record<Judge, string>;

export const JUDGE_FILL: Record<Judge, string> = {
  pg: "fill-slate-200",
  gr: "fill-amber-300",
  gd: "fill-green-400",
  bd: "fill-orange-400",
  poor: "fill-pink-500",
};

export const TIMING_TEXT: Record<Timing, string> = {
  fast: "text-cyan-300",
  slow: "text-orange-500",
  "?": "text-bpim-muted",
};

export const TIMING_TEXT_COLOR = {
  fast: "cyan-300",
  slow: "orange-500",
  "?": "muted",
} as const satisfies Record<Timing, string>;

export const TIMING_STROKE: Record<Timing, string> = {
  fast: "stroke-cyan-300",
  slow: "stroke-orange-500",
  "?": "stroke-slate-400",
};

/** 譜面の表示（textage と同じ色分け）。皿・白鍵・黒鍵・レーンの地 */
export const NOTE_FILL = {
  scratch: "fill-red-500",
  white: "fill-slate-100",
  blue: "fill-blue-500",
  lane: "fill-slate-950",
} as const;

/** 譜面のノーツの色（textage と同じ）。皿は赤、白鍵（奇数）は白、黒鍵（偶数）は青 */
export const noteFill = (lane: number) =>
  lane === 0 ? NOTE_FILL.scratch : lane % 2 ? NOTE_FILL.white : NOTE_FILL.blue;
