import type { Analysis } from "./analysis";
import type { Chart, ChartRef } from "./chart";
import type { LaneMapping } from "./lanes";
import type { SongCandidate } from "./title";
import type { ScanResult } from "./video";

/** 解析の段階。confirm は、判別したプレーサイド（1P/2P）をユーザーに確かめてもらう間 */
export type Stage = "idle" | "layout" | "confirm" | "scan" | "chart" | "analyze" | "ready" | "error";

export type Side = "1P" | "2P";

/** 動画を処理している間の進み具合（処理したフレーム数・総フレーム数の見積もり・処理中のフレームの縮小画像） */
export type Progress = { done: number; total: number; thumb: ImageBitmap | null };

/** 解析が終わったプレー */
export type PlaybackResult = {
  ref: ChartRef;
  chart: Chart;
  analysis: Analysis;
  mapping: LaneMapping;
};

export type PlaybackState = {
  stage: Stage;
  file: File | null;
  /** 動画の読み取りの進み具合 */
  progress: Progress | null;
  /** 画面から判別したプレーサイド（判別できなければ null）と、確かめてもらうためのフレーム */
  side: Side | null;
  preview: ImageBitmap | null;
  scan: ScanResult | null;
  candidates: SongCandidate[];
  result: PlaybackResult | null;
  error: string | null;
};
