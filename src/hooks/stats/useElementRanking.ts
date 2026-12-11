import type { ElementId } from "@bpim/chart-detect";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import type { ElementRankingResponse } from "@/types/stats/elementTendency";

/** 要素ごとの総合 BPI のランキング（☆12） */
export const useElementRanking = (userId: string, version: string, element: ElementId) => {
  const { data, isLoading, error } = useAuthedSWRV2<ElementRankingResponse>(`${API_V2_PREFIX}/users/${userId}/stats/element-ranking?${new URLSearchParams({ version, element })}`, { revalidateOnFocus: false });
  return { data, isLoading, isError: error };
};
