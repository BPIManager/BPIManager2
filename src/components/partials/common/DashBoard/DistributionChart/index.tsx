import { useRouter } from "next/router";
import {
  bpiListQuery,
  rankListQuery,
  scoreRateListQuery,
  scoreListTarget,
} from "@/utils/dashboard/scoreListLink";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useDjRankDistribution } from "@/hooks/stats/useDJRankDistribution";
import { useBPIDistribution } from "@/hooks/stats/useBPIDistribution";
import { useScoreRateDistribution } from "@/hooks/stats/useScoreRateDistribution";
import { useDistributionHeadline } from "@/hooks/dashboard/useDistributionHeadline";
import DistributionChart from "./ui";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { getRankColorFromTheme } from "@/constants/theme/djRankColor";
import { getBpiColorFromTheme } from "@/constants/theme/bpiColor";
import { getScoreRateColorFromTheme } from "@/constants/theme/scoreRateColor";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useHeldData } from "@/hooks/common/useHeldData";
import { useBpiStep } from "@/hooks/common/useBpiStep";
import type { DistributionSectionProps } from "@/types/ui/distribution";
import { ChartData } from "@/types/ui/chart";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";

export const BPI_STEP_OPTIONS = [10, 5, 2, 1] as const;
export type BpiStep = (typeof BPI_STEP_OPTIONS)[number];

const DistributionSection = ({
  type,
  myUserId,
  rivalUserId,
  myName,
  rivalName,
  mode,
  onModeChange,
  showListAction = false,
  listLink,
}: DistributionSectionProps) => {
  const router = useRouter();
  const { levels, diffs, version, compareVersion } = useStatsFilter();
  const { t } = useTranslation();
  const effectiveMyName = myName ?? t("dashboard.me");
  const c = useChartColors();
  const { bpiStep, handleStepFiner, handleStepCoarser } = useBpiStep();
  const {
    bpiStep: scoreRateStep,
    handleStepFiner: handleScoreRateStepFiner,
    handleStepCoarser: handleScoreRateStepCoarser,
  } = useBpiStep();

  const isCompareMode = !rivalUserId && !!compareVersion;
  const effectiveRivalUserId =
    rivalUserId ?? (isCompareMode ? myUserId : undefined);
  const effectiveRivalVersion = rivalUserId ? version : compareVersion;
  const effectiveRivalName = rivalUserId
    ? (rivalName ?? t("dashboard.rival"))
    : getVersionNameFromNumber(compareVersion);

  const isBpi = type === "bpi";
  const isScoreRate = type === "scoreRate";

  const {
    distribution: myRankDist,
    isLoading: myRankLoading,
    isError: myRankError,
  } = useDjRankDistribution(
    type === "rank" ? myUserId : undefined,
    levels,
    diffs,
    version,
  );
  const { distribution: rivalRankDist, isLoading: rivalRankLoading } =
    useDjRankDistribution(
      type === "rank" ? effectiveRivalUserId : undefined,
      levels,
      diffs,
      effectiveRivalVersion,
    );

  const {
    distribution: myBpiDist,
    isLoading: myBpiLoading,
    isError: myBpiError,
  } = useBPIDistribution(
    isBpi ? myUserId : undefined,
    levels,
    diffs,
    version,
    bpiStep,
  );
  const { distribution: rivalBpiDist, isLoading: rivalBpiLoading } =
    useBPIDistribution(
      isBpi ? effectiveRivalUserId : undefined,
      levels,
      diffs,
      effectiveRivalVersion,
      bpiStep,
    );

  const {
    distribution: myScoreRateDist,
    isLoading: myScoreRateLoading,
    isError: myScoreRateError,
  } = useScoreRateDistribution(
    isScoreRate ? myUserId : undefined,
    levels,
    diffs,
    version,
    scoreRateStep,
  );
  const { distribution: rivalScoreRateDist, isLoading: rivalScoreRateLoading } =
    useScoreRateDistribution(
      isScoreRate ? effectiveRivalUserId : undefined,
      levels,
      diffs,
      effectiveRivalVersion,
      scoreRateStep,
    );

  const latestMyDist = isBpi
    ? myBpiDist
    : isScoreRate
      ? myScoreRateDist
      : myRankDist;
  const latestRivalDist = isBpi
    ? rivalBpiDist
    : isScoreRate
      ? rivalScoreRateDist
      : rivalRankDist;
  const myLoading = isBpi
    ? myBpiLoading
    : isScoreRate
      ? myScoreRateLoading
      : myRankLoading;
  const myError = isBpi
    ? myBpiError
    : isScoreRate
      ? myScoreRateError
      : myRankError;
  const rivalLoading = isBpi
    ? rivalBpiLoading
    : isScoreRate
      ? rivalScoreRateLoading
      : rivalRankLoading;

  const { data: myDist, isStale: isMyStale } = useHeldData(
    latestMyDist,
    myLoading,
    myUserId && `${type}:${myUserId}`,
  );
  const { data: rivalDist, isStale: isRivalStale } = useHeldData(
    latestRivalDist,
    rivalLoading,
    effectiveRivalUserId && `${type}:${effectiveRivalUserId}`,
  );

  const bpiSkeletonCount = Math.floor(110 / bpiStep) + 2;
  const scoreRateSkeletonCount = Math.floor(100 / scoreRateStep) + 1;

  const headline = useDistributionHeadline({
    data: myDist,
    rival:
      effectiveRivalUserId && rivalDist
        ? { data: rivalDist, name: effectiveRivalName }
        : undefined,
    step: isBpi ? bpiStep : isScoreRate ? scoreRateStep : undefined,
    type,
  });

  const hue = isBpi ? "bpi" : "rank";

  const config = {
    rank: {
      title: t("dashboard.distribution.djRankTitle"),
      getColor: (label: string) => getRankColorFromTheme(label, c),
      skeletonCount: 9,
    },
    bpi: {
      title: t("dashboard.distribution.bpiTitle"),
      getColor: (label: string) => getBpiColorFromTheme(label, c),
      skeletonCount: bpiSkeletonCount,
    },
    scoreRate: {
      title: t("dashboard.distribution.scoreRateTitle"),
      getColor: (label: string) => getScoreRateColorFromTheme(label, c),
      skeletonCount: scoreRateSkeletonCount,
    },
  }[type];

  const displayMode = mode && onModeChange ? { mode, onModeChange } : undefined;

  // 分布の1区間に該当する譜面だけを絞り込んだスコア一覧(/my/[version])を開く
  const getAction = showListAction
    ? (label: string) => {
        const filter = isBpi
          ? bpiListQuery(label, bpiStep)
          : isScoreRate
            ? scoreRateListQuery(label, scoreRateStep)
            : rankListQuery(label);
        return {
          label: t("dashboard.distribution.showList"),
          onClick: () =>
            router.push(
              scoreListTarget(listLink, version, {
                ...filter,
                levels: levels.join(","),
                difficulties: diffs.join(","),
                page: "1",
              }),
            ),
        };
      }
    : undefined;

  const isLoading =
    (myLoading && !isMyStale) ||
    (!!effectiveRivalUserId && rivalLoading && !isRivalStale);
  if (isLoading) {
    return (
      <DistributionChart
        title={config.title}
        hue={hue}
        myData={[]}
        isLoading={true}
        getColor={config.getColor}
        skeletonCount={config.skeletonCount}
        displayMode={displayMode}
      />
    );
  }

  if (myError) {
    return (
      <DashCard>
        <FetchErrorState error={myError} />
      </DashCard>
    );
  }

  const hasData = (d?: ChartData[]) => d && d.some((item) => item.count > 0);
  if (!hasData(myDist) && !hasData(rivalDist)) return null;

  const stepControl =
    isBpi || isScoreRate
      ? {
          step: isBpi ? bpiStep : scoreRateStep,
          onStepFiner: isBpi ? handleStepFiner : handleScoreRateStepFiner,
          onStepCoarser: isBpi ? handleStepCoarser : handleScoreRateStepCoarser,
          canStepFiner: isBpi
            ? BPI_STEP_OPTIONS.indexOf(bpiStep) < BPI_STEP_OPTIONS.length - 1
            : BPI_STEP_OPTIONS.indexOf(scoreRateStep) <
              BPI_STEP_OPTIONS.length - 1,
          canStepCoarser: isBpi
            ? BPI_STEP_OPTIONS.indexOf(bpiStep) > 0
            : BPI_STEP_OPTIONS.indexOf(scoreRateStep) > 0,
        }
      : undefined;

  return (
    <DistributionChart
      title={config.title}
      hue={hue}
      headline={headline}
      myData={myDist || []}
      isLoading={false}
      isStale={isMyStale || isRivalStale}
      getColor={config.getColor}
      myName={effectiveMyName}
      rivalComparison={
        effectiveRivalUserId && rivalDist
          ? { rivalData: rivalDist, rivalName: effectiveRivalName }
          : undefined
      }
      stepControl={stepControl}
      displayMode={displayMode}
      getAction={getAction}
    />
  );
};

export default DistributionSection;
