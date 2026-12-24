import type { DistributionHeadline } from "@/components/partials/common/DashBoard/DistributionChart/ui";
import type { ChartData } from "@/types/ui/chart";
import {
  averageBpi,
  averageScoreRate,
  type SongAverage,
} from "@/utils/logs/songAverages";
import DifficultyAverages from "./difficultyAverages";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useLogsDetail } from "@/hooks/batches/useBatchDetail";
import {
  getBpiDistribution,
  getRankDistribution,
} from "@/utils/logs/getDistribution";
import { useRouter } from "next/router";
import DailyBatchNotice from "../DailyBatchNotice/ui";
import { BatchSummaryCards } from "../LogSummary/ui";
import LogRank from "../LogRanking";
import BatchSongsTable from "../LogTable";
import LogNavigator from "../LogsNav/ui";
import BatchTotalBpiCard from "../TotalBPI/ui";
import LogsDetailContentSkeleton from "./skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import type { LogsDetailViewProps } from "@/types/logs/detail";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import BatchDeleteSection from "./BatchDeleteSection";
import ShareResultModal from "@/components/partials/modal/Share";
import { formatLogPeriod } from "@/utils/logs/formatLogPeriod";
import DistributionChart from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { RANK_COLORS } from "@/constants/theme/djRankColor";
import { getBpiColor } from "@/constants/theme/bpiColor";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  AppTabsList,
  AppTabsTrigger,
} from "@/components/ui/complex/navigation/tabs/tabs";
import { useBpiStep } from "@/hooks/common/useBpiStep";
import MonthlyReviewBanner from "@/components/partials/common/MonthlyReviewBanner";
import dayjs from "@/lib/dayjs";
import PerformanceTab from "../Performance";
import LogRadarGrowth from "../LogRadarGrowth";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const LogsDetailContent = ({
  userId,
  version,
  batchId,
  date,
  type,
  isPublicPage,
}: LogsDetailViewProps) => {
  const { t, tFormat } = useTranslation();
  const router = useRouter();
  const { bpiStep, handleStepFiner, handleStepCoarser } = useBpiStep(5);

  const groupedBy = (router.query.groupedBy as string) || "createdAt";
  const apiType =
    type === "weekly" ? "week" : type === "monthly" ? "month" : "day";

  const {
    details,
    summary,
    isLoading: isl,
    isError,
    overtakenSongs,
    versionOvertakenSongs,
    mutate,
  } = useLogsDetail(userId, version, {
    batchId,
    date,
    groupedBy,
    type: apiType,
  });
  const isLoading = isl || (!details && !isError);

  const summaryRef = useRef<HTMLDivElement>(null);
  const rankRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const showPerformanceTab = type === "daily";
  const activeTab =
    showPerformanceTab && router.query.view === "performance"
      ? "performance"
      : router.query.levels || router.query.difficulties
        ? "songs"
        : "summary";

  const handleTabChange = (nextTab: string) => {
    const nextQuery = { ...router.query };

    if (nextTab === "performance") {
      nextQuery.view = "performance";
    } else if (nextTab === "songs") {
      delete nextQuery.view;
      nextQuery.levels = "11,12";
      nextQuery.difficulties = "ANOTHER,LEGGENDARIA,HYPER";
      nextQuery.page = "1";
    } else {
      delete nextQuery.view;
      const filterKeys = [
        "levels",
        "difficulties",
        "search",
        "page",
        "sortKey",
        "sortOrder",
        "bpmMin",
        "bpmMax",
        "isSofran",
        "since",
        "until",
        "versions",
        "clearStates",
        "compareVersion",
        "compareResult",
      ];
      filterKeys.forEach((key) => delete nextQuery[key]);
    }

    router.push({ query: nextQuery }, undefined, { shallow: true });
  };

  const handleOpenList = (compareVersion: string) => {
    const nextQuery = {
      ...router.query,
      levels: "11,12",
      difficulties: "ANOTHER,LEGGENDARIA,HYPER",
      page: "1",
      compareVersion,
      compareResult: "plus",
    };
    router.push({ query: nextQuery }, undefined, { shallow: true });
  };

  // レーダーのカテゴリで絞り込んだ更新楽曲タブを開く（レーダーは☆12のみが対象）
  const handleOpenRadarCategory = (category: string) => {
    const { view: _view, ...rest } = router.query;
    router.push(
      {
        query: {
          ...rest,
          levels: "12",
          difficulties: "ANOTHER,LEGGENDARIA,HYPER",
          page: "1",
          radarCategories: category,
        },
      },
      undefined,
      { shallow: true },
    );
  };

  // パフォーマンスタブはプレイ日(lastPlayed)基準のため、同じ集合になるよう groupedBy も合わせる
  const handleOpenUpdatedSongs = () => {
    const { view: _view, ...rest } = router.query;
    router.push(
      {
        query: {
          ...rest,
          groupedBy: "lastPlayed",
          levels: "11,12",
          difficulties: "ANOTHER,LEGGENDARIA,HYPER",
          page: "1",
          sortKey: "updatedAt",
          sortOrder: "desc",
        },
      },
      undefined,
      { shallow: true },
    );
  };

  const bpiData = getBpiDistribution(details?.songs ?? [], bpiStep);
  const rankData = getRankDistribution(details?.songs ?? []);
  const headlineOf = (
    average: SongAverage | null,
    label: string,
    unit: string | undefined,
    format: (value: number, digits: number) => string,
    bandOf: (average: number) => ChartData[],
  ): DistributionHeadline | undefined =>
    average
      ? {
          value: format(average.value, 2),
          unit,
          label,
          sub: t("logs.detail.averageBand"),
          labels: bandOf(average.value)
            .filter((d) => d.count > 0)
            .map((d) => d.label),
          breakdown: (
            <DifficultyAverages
              items={average.byDifficulty}
              format={(v) => format(v, 1)}
            />
          ),
        }
      : undefined;
  const bpiHeadline = headlineOf(
    averageBpi(details?.songs ?? []),
    t("logs.detail.averageBpi"),
    undefined,
    (v, digits) => v.toFixed(digits),
    (v) => getBpiDistribution([{ current: { bpi: v } }], bpiStep),
  );
  const rankHeadline = headlineOf(
    averageScoreRate(details?.songs ?? []),
    t("logs.detail.averageScoreRate"),
    "%",
    (v, digits) => (v * 100).toFixed(digits),
    (v) => getRankDistribution([{ notes: 1, current: { exScore: v * 2 } }]),
  );

  if (isLoading) return <LogsDetailContentSkeleton />;
  if (isError || !details)
    return <FetchErrorState error={isError} onRetry={() => mutate()} />;

  const currentBpi = details.pagination.current?.totalBpi ?? -15;

  return (
    <Flex direction="col" gap={6} w="full">
      <LogNavigator
        pagination={details.pagination}
        type={type as "batch" | "daily" | "weekly" | "monthly"}
      />

      {type === "batch" && details.pagination.dailyBatchIds && (
        <DailyBatchNotice
          dailyBatchIds={details.pagination.dailyBatchIds}
          currentBatchId={batchId as string}
          createdAt={details.pagination.current.createdAt}
          version={version as string}
        />
      )}

      {type === "monthly" && date && userId != null && (
        <MonthlyReviewBanner
          userId={userId}
          month={dayjs.tz(date).format("YYYY-MM")}
          version={version}
        />
      )}

      <ShareResultModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        songs={details.songs}
        period={formatLogPeriod(
          type,
          date ?? details.pagination.current.createdAt,
          {
            day: t("share.card.dateFormat"),
            month: t("logs.nav.fmt.yearMonth"),
          },
        )}
        totalBpi={{
          current: currentBpi,
          prev: details.pagination.prev?.totalBpi ?? null,
        }}
        radarTarget={{
          userId,
          version,
          periodKey: type === "batch" ? batchId : date,
          type: type === "batch" ? "batch" : apiType,
          groupedBy,
        }}
        screen={{
          summary: summaryRef,
          ranking: rankRef,
          list: listRef,
          onTargetChange: (target) =>
            handleTabChange(target === "list" ? "songs" : "summary"),
        }}
      />

      <Box asChild w="full">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <Flex
            w="full"
            direction={{ base: "col", sm: "row" }}
            gap={{ base: 3, sm: 4 }}
            align={{ sm: "center" }}
            justify={{ sm: "between" }}
          >
            {/* タブは文字幅に合わせて並べ、狭い画面で収まらない場合は横スクロールにして重なりを防ぐ */}
            <Box
              asChild
              w="full"
              justify="start"
              overflowX="auto"
              maxW={{ sm: "md" }}
            >
              <AppTabsList
                visual="minimal"
                style={{
                  gridTemplateColumns: `repeat(${showPerformanceTab ? 3 : 2}, max-content)`,
                }}
              >
                <Box asChild whitespace="nowrap" padX="md">
                  <AppTabsTrigger visual="minimal" value="summary">
                    {t("logs.detail.tab.summary")}
                  </AppTabsTrigger>
                </Box>
                <Box asChild whitespace="nowrap" padX="md">
                  <AppTabsTrigger visual="minimal" value="songs">
                    {tFormat("logs.detail.tab.songs", {
                      count: details.songs.length,
                    })}
                  </AppTabsTrigger>
                </Box>
                {showPerformanceTab && (
                  <Box asChild whitespace="nowrap" padX="md">
                    <AppTabsTrigger visual="minimal" value="performance">
                      {t("logs.detail.tab.performance")}
                    </AppTabsTrigger>
                  </Box>
                )}
              </AppTabsList>
            </Box>

            {!isPublicPage && (
              <Box shrink={0} self={{ base: "end", sm: "auto" }}>
                <Box asChild textStyle="bodyStrong">
                  <Button
                    shape="pill"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsModalOpen(true)}
                  >
                    <Box as={Share2} h={4} w={4} />
                    {t("logs.detail.share")}
                  </Button>
                </Box>
              </Box>
            )}
          </Flex>

          <Box asChild padY="xl">
            <TabsContent value="summary">
              <Flex direction="col" gap={4}>
                <Flex
                  ref={summaryRef}
                  direction="col"
                  gap={4}
                  pad={isModalOpen ? "lg" : "none"}
                >
                  <BatchTotalBpiCard pagination={details.pagination} />
                  {summary && (
                    <BatchSummaryCards
                      isSharing={isModalOpen}
                      summary={summary}
                      recordCounts={details.recordCounts}
                      version={version}
                      onOpenList={handleOpenList}
                    />
                  )}
                  <Grid cols={{ base: 1, lg: 2 }} gap={4}>
                    <DistributionChart
                      title={t("logs.detail.bpiDist")}
                      hue="bpi"
                      headline={bpiHeadline}
                      myData={bpiData}
                      isLoading={isLoading}
                      getColor={getBpiColor}
                      stepControl={{
                        step: bpiStep,
                        onStepFiner: handleStepFiner,
                        onStepCoarser: handleStepCoarser,
                        canStepFiner: true,
                        canStepCoarser: true,
                      }}
                    />
                    <DistributionChart
                      title={t("logs.detail.rankDist")}
                      hue="rank"
                      headline={rankHeadline}
                      myData={rankData}
                      isLoading={isLoading}
                      getColor={(l) => RANK_COLORS[l]}
                    />
                  </Grid>
                  <LogRadarGrowth
                    userId={userId}
                    version={version}
                    periodKey={type === "batch" ? batchId : date}
                    type={type === "batch" ? "batch" : apiType}
                    groupedBy={groupedBy}
                    onOpenCategoryList={handleOpenRadarCategory}
                  />
                </Flex>
                <Flex
                  ref={rankRef}
                  direction="col"
                  gap={4}
                  pad={isModalOpen ? "lg" : "none"}
                >
                  <LogRank
                    details={details.songs}
                    type="top"
                    userId={userId}
                    version={version}
                    onScoreSaved={() => mutate()}
                  />
                  <LogRank
                    isSharing={isModalOpen}
                    details={details.songs}
                    type="growth"
                    userId={userId}
                    version={version}
                    onScoreSaved={() => mutate()}
                  />
                </Flex>
                {overtakenSongs && overtakenSongs.length > 0 && (
                  <Box pad={isModalOpen ? "lg" : "none"}>
                    <LogRank
                      isSharing={isModalOpen}
                      details={details.songs}
                      type="overtake"
                      userId={userId}
                      version={version}
                      onScoreSaved={() => mutate()}
                    />
                  </Box>
                )}
                {versionOvertakenSongs && versionOvertakenSongs.length > 0 && (
                  <Box pad={isModalOpen ? "lg" : "none"}>
                    <LogRank
                      isSharing={isModalOpen}
                      details={details.songs}
                      type="versionOvertake"
                      userId={userId}
                      version={version}
                      onScoreSaved={() => mutate()}
                    />
                  </Box>
                )}
              </Flex>
            </TabsContent>
          </Box>

          <TabsContent value="songs">
            <BatchSongsTable
              songs={details.songs}
              userId={userId}
              version={version}
              listRef={listRef}
              onScoreSaved={() => mutate()}
            />
          </TabsContent>

          {showPerformanceTab && (
            <Box asChild padY="xl">
              <TabsContent value="performance">
                <PerformanceTab
                  userId={userId}
                  version={version}
                  date={date}
                  canImport={!isPublicPage}
                  active={activeTab === "performance"}
                  onOpenSongs={handleOpenUpdatedSongs}
                />
              </TabsContent>
            </Box>
          )}
        </Tabs>
      </Box>

      {!isPublicPage && type === "batch" && (
        <BatchDeleteSection
          userId={userId ?? ""}
          batchId={batchId ?? ""}
          version={version ?? ""}
          isLatest={!details.pagination.next}
        />
      )}
    </Flex>
  );
};

export default LogsDetailContent;
