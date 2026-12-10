import { useMemo } from "react";
import useSWR from "swr";
import type { User as FirebaseUser } from "firebase/auth";
import { fetchSongContribution } from "@/services/swr/analytics";
import type { GoalSongStep } from "@/types/songs/goal";

/**
 * 目標の曲ごとに、作成時からのスコア更新が総合BPIに効いている分を songId をキーにした Map で返す。
 *
 * @param steps - 対象の曲。現在のスコアが変わると再取得する
 */
export const useSongContributions = (
  userId: string | undefined,
  fbUser: FirebaseUser | null | undefined,
  steps: GoalSongStep[],
) => {
  const signature = steps
    .map((s) => `${s.songId}:${s.fromExScore}:${s.currentExScore}`)
    .join();

  const { data } = useSWR(
    userId && steps.length > 0
      ? ["songContribution", userId, signature]
      : null,
    () =>
      fetchSongContribution(
        userId!,
        fbUser,
        steps.map((s) => ({ songId: s.songId, baselineExScore: s.fromExScore })),
      ),
    { revalidateOnFocus: false, keepPreviousData: true },
  );

  return useMemo(
    () =>
      new Map(data?.contributions.map((c) => [c.songId, c.contribution])),
    [data],
  );
};
