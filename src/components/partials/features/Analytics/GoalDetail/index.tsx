"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import SongsTable from "@/components/partials/common/Table";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { PageLoader } from "@/components/ui/loading-spinner";
import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useBpiOptimizerMemos } from "@/hooks/analytics/useOptimizeMemo";
import { useCurrentScoreMaps } from "@/hooks/analytics/useCurrentScoreMaps";
import { useSongContributions } from "@/hooks/analytics/useSongContributions";
import { useTotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { buildStepProgress } from "@/utils/goals/progress";
import GoalSummary from "./ui";

const GoalDetail = ({ reportId }: { reportId: string }) => {
  const router = useRouter();
  const { fbUser } = useUser();
  const userId = fbUser?.uid;

  const { memos, memosError, renameMemo } = useBpiOptimizerMemos(
    userId,
    fbUser,
  );
  const {
    currentScores,
    currentBpis,
    isLoading: isScoresLoading,
  } = useCurrentScoreMaps(userId);
  const { stats } = useTotalBpiStats(userId, latestVersion);

  const memo = memos?.find((m) => m.reportId === reportId);
  const steps = useMemo(
    () => (memo ? buildStepProgress(memo, currentScores, currentBpis) : []),
    [memo, currentScores, currentBpis],
  );
  const contributions = useSongContributions(
    isScoresLoading ? undefined : userId,
    fbUser,
    steps,
  );
  const goalSteps = useMemo(
    () =>
      steps.map((step) => ({
        ...step,
        contribution: contributions.get(step.songId),
      })),
    [steps, contributions],
  );

  // 自分の目標でない場合は、共有リンクと同じくインポートの案内に回す
  const isNotOwn = !!memos && !memo;
  useEffect(() => {
    if (!isNotOwn) return;
    router.replace({ pathname: "/optimizer", query: { goal: reportId } });
    // router はレンダーごとに変わりうるため、依存に含めると遷移が重複する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNotOwn, reportId]);

  if (memosError && !memos) return <FetchErrorState error={memosError} />;
  if (!memo || isScoresLoading) return <PageLoader />;

  return (
    <>
      <GoalSummary
        memo={memo}
        steps={steps}
        liveCurrentTotalBpi={stats?.totalBpi ?? null}
        onRename={(name) => renameMemo(memo.reportId, name)}
      />
      <SongsTable userId={userId} goalSteps={goalSteps} />
    </>
  );
};

export default GoalDetail;
