import type { ElementId } from "@bpim/chart-detect";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";

/**
 * 要素ごとの総合 BPI・順位・得意苦手（☆12）。
 * @param element 指定すると、その要素の曲と予想スコアも取得する
 */
export const useElementTendency = (userId: string | undefined, version: string, element?: ElementId) => {
  const query = new URLSearchParams({ version, ...(element && { element }) });
  const { data, isLoading, error, mutate } = useAuthedSWRV2<ElementTendencyResponse>(userId ? `${API_V2_PREFIX}/users/${userId}/stats/elements?${query}` : null, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });
  return { data, isLoading, isError: error, mutate };
};
