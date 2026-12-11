import type { ElementId } from "@bpim/chart-detect";
import type { SongWithScore } from "@/types/songs/score";
import type { PredictedScore } from "@/types/songs/tendency";

export type TendencyVerdict = "strong" | "weak" | "even";

export interface TendencyRank {
  /** 全ユーザーの中での順位。集計のないバージョンは null */
  rank: number | null;
  total: number;
}

/** 要素 1 つの得意・苦手 */
export interface ElementTendency extends TendencyRank {
  element: ElementId;
  songCount: number;
  playedCount: number;
  totalBpi: number;
  /** 実力から見込まれるスコアとの差の平均（点）。比べられる曲がなければ null */
  scoreGap: number | null;
  /** 差がばらつきより大きいときだけ strong / weak。曲が少なければ null */
  verdict: TendencyVerdict | null;
}

export interface TendencySong extends SongWithScore {
  /** その要素の強さ。☆12 の譜面と比べた位置（0〜100） */
  strength: number;
  /** その要素が強い小節の割合（0〜1） */
  share: number;
  predicted: PredictedScore | null;
}

export interface ElementTendencyResponse {
  version: string;
  overall: TendencyRank & { totalBpi: number };
  /** 予想に使ったスコアの数。少なすぎると予想を出さない */
  observations: number;
  /** 前作のスコアも使ったか */
  usesPreviousVersion: boolean;
  elements: ElementTendency[];
  /** element を指定したときだけ、その要素の曲 */
  songs?: TendencySong[];
}

export interface PredictedScoreResponse {
  predicted: PredictedScore | null;
  /** スコアが少なすぎて予想を出せないか */
  needsMoreScores: boolean;
}
