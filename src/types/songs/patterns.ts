import type { ElementId } from "@bpim/chart-detect";
import type { VoteType } from "@/types/db";

export interface SongPatternItem {
  pattern: string;
  score: number;
  /** 5040 通り中の順位（1 が最良） */
  patternRank: number;
  /** この並び以上の点になる並びの割合。普通の RANDOM でこれ以上の配置を引く確率 */
  topRatio: number;
  upvoteCount: number;
  downvoteCount: number;
  myVote: VoteType | null;
}

export interface PatternsPage {
  items: SongPatternItem[];
  nextCursor: number | null;
  /** 順位で重視できる要素。slot 1 がいちばん強い要素 */
  focusOptions: { slot: number; element: ElementId }[];
  /** そのほかに重視できる要素（選ぶとその場で順位を計算する） */
  otherOptions: ElementId[];
  /** focus を省略したときに使う順位。いちばん強い要素が抜けている譜面は "1"、そうでなければ "0"（譜面全体） */
  defaultFocus: "0" | "1";
}

/** 0 = 譜面全体、1〜3 = 重視する要素の slot */
export type PatternFocusSlot = 0 | 1 | 2 | 3;

/** API の focus に渡す値。slot の番号か要素の id */
export type PatternFocus = `${PatternFocusSlot}` | ElementId;
