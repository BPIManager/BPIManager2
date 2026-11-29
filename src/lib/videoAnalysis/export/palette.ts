import type { Judge, Timing } from "@/types/videoAnalysis/domain";

/** 動画に描く印の色。キャンバスに直接描くので CSS のトークンは使えず、ここで決める（globals.css の --judge-* と同じ色） */
export const JUDGE_COLOR: Record<Judge, string> = {
  pg: "#e6e9ef",
  gr: "#f2c14e",
  gd: "#5fd068",
  bd: "#ff9640",
  poor: "#ff3b8d",
};

export const TIMING_COLOR: Record<Timing, string> = { fast: "#3fd5ff", slow: "#ff6a3d", "?": "#c8ccd6" };

/** 譜面のノーツの色（皿・白鍵・黒鍵）。globals.css の --note-* と同じ */
export const NOTE_COLOR = ["#ff4b55", "#e9ecf2", "#4d9bff"] as const;

/** 空 POOR の印の色 */
export const EMPTY_POOR_COLOR = "#c084fc";

export const JUDGE_LABEL: Record<Judge, string> = { pg: "PGREAT", gr: "GREAT", gd: "GOOD", bd: "BAD", poor: "POOR" };
export const TIMING_LABEL: Record<Timing, string> = { fast: "FAST", slow: "SLOW", "?": "" };
