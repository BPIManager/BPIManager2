import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import type { PredictedScoreResponse } from "@/types/stats/elementTendency";

/** 1 曲の予想スコア。userId がなければ取得しない */
export const usePredictedScore = (userId: string | undefined, version: string, songId: number) => {
  const query = new URLSearchParams({ version, songId: String(songId) });
  const { data, isLoading, error } = useAuthedSWRV2<PredictedScoreResponse>(userId ? `${API_V2_PREFIX}/users/${userId}/stats/predicted-score?${query}` : null, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
  });
  return { data, isLoading, isError: error };
};
