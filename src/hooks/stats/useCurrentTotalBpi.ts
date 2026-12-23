import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import type { TotalBpiScope } from "@/utils/stats/totalBpiScope";

export interface TotalBpiStats {
  totalBpi: number;
  estimatedRank: number;
  playedCount: number;
  totalCount: number;
  area: string | null;
  areaRank: number | null;
  totalInArea: number | null;
}

/**
 * 総合BPIを取得する。
 *
 * @param asOf - この日までのスコアで計算する（省略時は現在）
 * @param scope - 母数にするレベル・難易度（省略時は☆12・全難易度）
 */
export const useTotalBpiStats = (
  userId: string | undefined,
  version: string,
  asOf?: string,
  scope?: TotalBpiScope,
) => {
  const params = new URLSearchParams({ version });
  if (asOf) params.set("asOf", asOf);
  scope?.levels.forEach((l) => params.append("level", l));
  scope?.difficulties.forEach((d) => params.append("difficulty", d));

  const url =
    userId && version
      ? `${API_V2_PREFIX}/users/${userId}/stats/totalBpi?${params.toString()}`
      : null;

  const { data, error, isLoading } = useAuthedSWRV2<TotalBpiStats>(url);
  return { stats: data, isLoading, isError: error };
};

export const useActiveDates = (
  userId: string | undefined,
  version: string,
) => {
  const url =
    userId && version
      ? `${API_V2_PREFIX}/users/${userId}/stats/activeDates?version=${version}`
      : null;

  const { data, isLoading } = useAuthedSWRV2<string[]>(url);
  return { dates: data ?? [], isLoading };
};
