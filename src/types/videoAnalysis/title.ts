import type { ChartRef } from "./chart";
import type { OcrBox } from "./layout";

/** 曲名の欄を OCR した文字列（1 フレーム分） */
export type TitleTexts = { title: string; artist: string; difficulty: string; level: string };

/** フレーム全体を OCR する */
export type OcrRequest = { images: ImageData[] };
export type OcrMessage = { type: "done"; boxes: OcrBox[][] } | { type: "error"; message: string };

/** 曲の候補。score は 0〜1（曲名とアーティストの近さ） */
export type SongCandidate = { ref: ChartRef; score: number };
