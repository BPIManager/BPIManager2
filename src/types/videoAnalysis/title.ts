import type { ChartRef } from "./chart";

/** 曲の候補。score は 0〜1（曲名とアーティストの近さ） */
export type SongCandidate = { ref: ChartRef; score: number };
