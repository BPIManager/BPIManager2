import type { ChartRef } from "./chart";

/** 曲名の欄を OCR した文字列（1 フレーム分） */
export type TitleTexts = { title: string; artist: string; difficulty: string; level: string };

/** 曲の候補。score は 0〜1（曲名とアーティストの近さ） */
export type SongCandidate = { ref: ChartRef; score: number };
