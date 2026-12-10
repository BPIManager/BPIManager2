import { useMemo } from "react";
import { useUserScores } from "@/hooks/table/useUserScores";

/**
 * 最新バージョンの自分のスコアを、目標の進捗計算用に songId をキーにした Map で返す。
 *
 * @param userId - 対象ユーザー ID（未定義の場合はフェッチしない）
 */
export const useCurrentScoreMaps = (userId: string | undefined) => {
  const { songs, isLoading } = useUserScores(userId);

  const maps = useMemo(
    () => ({
      currentScores: new Map(songs?.map((s) => [s.songId, s.exScore])),
      currentBpis: new Map(songs?.map((s) => [s.songId, s.bpi ?? null])),
    }),
    [songs],
  );

  return { ...maps, isLoading };
};
