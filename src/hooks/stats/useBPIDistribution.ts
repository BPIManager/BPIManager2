import { useStatsData } from "@/hooks/stats/useStatsData";

import type { RankDistItem } from "@/types/stats/distribution";

/**
 * 単曲 BPI の分布データを取得する。
 *
 * @param userId - 対象ユーザー ID（未定義の場合はフェッチしない）
 * @param levels - フィルタリングするレベル配列
 * @param difficulties - フィルタリングする難易度配列
 * @param version - IIDX バージョン文字列
 * @param step - バケット幅（1/2/5/10、デフォルト 10）
 * @param atLeast - 指定すると、各区間にこの BPI 以上の曲数を足す
 * @returns BPI 分布配列・ローディング状態・エラー情報
 */
export const useBPIDistribution = (
  userId: string | undefined,
  levels: string[],
  difficulties: string[],
  version: string,
  step?: number,
  atLeast?: number,
) => {
  const { data, error, isLoading } = useStatsData<RankDistItem[]>(
    "singleBPIDistribution",
    { userId, version, levels, difficulties, step, atLeast },
  );

  return { distribution: data, isLoading, isError: error };
};
