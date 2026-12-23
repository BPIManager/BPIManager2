import { useStatsData } from "@/hooks/stats/useStatsData";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import type { TotalBpiScope } from "@/utils/stats/totalBpiScope";

export const useTotalBpiHistory = (
  userId: string | undefined,
  version: string,
  scope: TotalBpiScope,
  groupBy: StatsGroupBy = "day",
) => {
  const { data, error, isLoading } = useStatsData<BpiHistoryItem[]>(
    "totalBPIhistory",
    { userId, version, ...scope, groupBy },
  );

  return { history: data, isLoading, isError: error };
};
