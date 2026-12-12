import type { ElementId } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";

export interface TicketItem {
  ticketId: string;
  expiresAt: string;
}

/** チケットを使う側。2P は並びを左右逆にした 1P の点で測る */
export type TicketSide = "1P" | "2P";

/**
 * 並びの良し悪しの測り方。main = 譜面ごとにいちばん強い要素を重視する、all = 譜面全体を同じ重さで見る、
 * auto = 譜面ごとに、いちばん強い要素が抜けていれば main、そうでなければ all（patternFocus の prefersFocus）
 */
export type TicketFocus = "auto" | "main" | "all";

export interface TicketSongResult {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  bpm: string;
  textage: string | null;
  /** 押しやすさの点。同じ譜面の中で並びを比べる値で、譜面どうしは比べられない */
  patternScore: number;
  /** 5040 通り中の順位（1 が最良） */
  patternRank: number;
  /** この並び以上の点になる並びの割合。普通の RANDOM でこれ以上の配置を引く確率 */
  topRatio: number;
  /** 5040 通りの平均から何標準偏差良いか（譜面全体で見たもの） */
  z: number;
  /** 順位を付けるときに重視した要素。譜面全体で見たとき（auto で全体を選んだときを含む）は null */
  focusElement: ElementId | null;
  exScore: number | null;
  bpi: number | null;
  clearState: string | null;
  bpiGap: number | null;
  upvoteCount: number;
  downvoteCount: number;
  myVote: "upvote" | "downvote" | null;
  elements: SongElements;
}

export interface TicketRecommendResult {
  ticketId: string;
  expiresAt: string;
  side: TicketSide;
  focus: TicketFocus;
  /** 1P で見た並び（2P はチケット番号を左右逆にしたもの）。投票はこの並びに付ける */
  pattern: string;
  items: TicketSongResult[];
  hasMore: boolean;
  totalBpi: number | null;
}

export type TicketSortKey = "topRatio" | "bpiGap" | "bpi";
