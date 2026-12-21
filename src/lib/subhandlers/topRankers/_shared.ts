import type { TopRankerAreaCount } from "@/lib/db/aggregates/topRankers/summary";

export interface TopRankersSummary {
  /** プレイヤーのIIDX IDが未設定のとき false（集計は常に空） */
  hasIidxId: boolean;
  counts: TopRankerAreaCount[];
}

