import type { Analysis } from "./analysis";
import type { Chart, ChartRef } from "./chart";
import type { LaneMapping } from "./lanes";
import type { SongCandidate } from "./title";
import type { ScanResult } from "./video";

/** 取得の進み具合（バイト）。total は分からなければ null */
export type DownloadProgress = { done: number; total: number | null };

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
  /** 動画を読む途中で失敗し、最初の画面に戻ったときの理由（動画分析のエラーの文字列）と動画の名前。モーダルで出す */
  failure: { message: string; fileName: string } | null;
  /** 解析を始める前にユーザーに聞いていること（統計への協力・曲名の読み取りに使うモデルの取得と、その進み具合） */
  ask: { kind: "stats" } | { kind: "model"; progress: DownloadProgress | null } | null;
  /** 統計への協力で、元の動画と解析結果を送っている状態（送らないときは null） */
  share: { status: "sending"; sent: number; total: number } | { status: "done" } | { status: "error" } | null;
};
