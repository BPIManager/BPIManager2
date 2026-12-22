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
  /** その傾向の曲の単曲 BPI の平均の、☆12 全体の平均との差。曲ごとの BPI の出やすさ（全プレーヤーの平均）は引いてある。比べられる曲がなければ null */
  bpiGap: number | null;
  /** 差がばらつきより大きいときだけ strong / weak。曲が少なければ null */
  verdict: TendencyVerdict | null;
}

/** その曲が、要素ごとの総合 BPI に貢献した点数 */
export interface SongContribution {
  /** 未プレーなら null */
  value: number | null;
  /** 総合 BPI の計算で、その曲の重みが占める割合（0〜1） */
  ratio: number;
}

export interface TendencySong extends SongWithScore {
  /** その要素の強さ。☆12 の譜面と比べた位置（0〜100） */
  strength: number;
  /** その要素が強い小節の割合（0〜1） */
  share: number;
  /** その要素の曲としての重み。その要素がその曲のスコアを左右し、全曲の中でも強いほど大きい */
  weight: number;
  predicted: PredictedScore | null;
  contribution: SongContribution;
}

/** 傾向を比べる相手のユーザー */
export interface TendencyCompareTarget {
  userId: string;
  name?: string;
}

export interface ElementTendencyResponse {
  version: string;
  elements: ElementTendency[];
  /** element を指定したときだけ、その要素の曲 */
  songs?: TendencySong[];
}

/** 要素ごとの総合 BPI のランキングの 1 行 */
export interface ElementRankingEntry {
  rank: number;
  userId: string;
  /** 非公開のユーザーは空 */
  userName: string;
  profileImage: string | null;
  totalBpi: number;
  /** 閲覧している本人か */
  isSelf: boolean;
  /** 傾向を表示している相手か */
  isTarget: boolean;
}

export interface ElementRankingResponse {
  /** 閲覧者のライバルと本人・表示している相手。ログインしていなければ null */
  rivals: ElementRankingEntry[] | null;
  global: ElementRankingEntry[];
}

export interface PredictedScoreResponse {
  predicted: PredictedScore | null;
  /** スコアが少なすぎて予想を出せないか */
  needsMoreScores: boolean;
}
