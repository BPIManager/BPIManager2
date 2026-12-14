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
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import type { LogsDetailViewProps } from "@/types/logs/detail";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import BatchDeleteSection from "./BatchDeleteSection";
import { useShareResult } from "@/hooks/share/useShare";
import ShareResultModal from "@/components/partials/modal/Share/ui";
import { BpiCalculator } from "@/lib/bpi";
import DistributionChart from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { RANK_COLORS } from "@/constants/theme/djRankColor";
import { getBpiColor } from "@/constants/theme/bpiColor";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { AppTabsList, AppTabsTrigger } from "@/components/ui/complex/tabs";
import { useBpiStep } from "@/hooks/common/useBpiStep";
import MonthlyReviewBanner from "@/components/partials/common/MonthlyReviewBanner";
import dayjs from "@/lib/dayjs";
import PerformanceTab from "../Performance";
import LogRadarGrowth from "../LogRadarGrowth";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
  const { share, isSharing } = useShareResult();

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

  if (isLoading) return <LogsDetailContentSkeleton />;
  if (isError || !details)
    return <FetchErrorState error={isError} onRetry={() => mutate()} />;

  const currentBpi = details.pagination.current?.totalBpi ?? -15;
  const prevBpi = details.pagination.prev?.totalBpi ?? -15;
  const bpiDiff = currentBpi - prevBpi;
  const currentRank = BpiCalculator.estimateRank(currentBpi);
  const bpiData = getBpiDistribution(details.songs, bpiStep);
  const rankData = getRankDistribution(details.songs);

  return (
    <Stack gap="3xl" fullWidth>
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
        target={{
          elements: {
            summary: summaryRef,
            ranking: rankRef,
            list: listRef,
          },
          shareData: {
            bpi: currentBpi,
            diff: bpiDiff,
            rank: currentRank,
            updateCount: details.songs.length,
          },
        }}
        onShare={share}
        isSharing={isSharing}
        onShareTypeChange={(shareType) =>
          handleTabChange(shareType === "list" ? "songs" : "summary")
        }
      />

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <Stack
          gap="lg"
          fullWidth
          rowAt="sm"
          rowAlign="center"
          rowJustify="between"
          smGap="xl"
        >
          {/* タブは文字幅に合わせて並べ、狭い画面で収まらない場合は横スクロールにして重なりを防ぐ */}
          <AppTabsList
            visual="minimal"
            className="w-full justify-start overflow-x-auto sm:max-w-md"
            style={{
              gridTemplateColumns: `repeat(${showPerformanceTab ? 3 : 2}, max-content)`,
            }}
          >
            <AppTabsTrigger
              visual="minimal"
              value="summary"
              className="whitespace-nowrap px-3"
            >
              {t("logs.detail.tab.summary")}
            </AppTabsTrigger>
            <AppTabsTrigger
              visual="minimal"
              value="songs"
              className="whitespace-nowrap px-3"
            >
              {tFormat("logs.detail.tab.songs", {
                count: details.songs.length,
              })}
            </AppTabsTrigger>
            {showPerformanceTab && (
              <AppTabsTrigger
                visual="minimal"
                value="performance"
                className="whitespace-nowrap px-3"
              >
                {t("logs.detail.tab.performance")}
              </AppTabsTrigger>
            )}
          </AppTabsList>

          {!isPublicPage && (
            <div className="shrink-0 self-end sm:self-auto">
              <Button
                variant="outline"
                size="sm"
                borderColor="default"
                background="transparent"
                hoverBackground="overlay-muted"
                paddingX="xl"
                onClick={() => setIsModalOpen(true)}
                weight="bold"
              >
                <XIcon className="mr-2 h-4 w-4" />
                {t("logs.detail.share")}
              </Button>
            </div>
          )}
        </Stack>

        <TabsContent
          value="summary"
          className="mt-0 py-6 focus-visible:outline-none"
        >
          <div ref={summaryRef} className={cn(isModalOpen ? "p-4" : "p-0")}>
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
            <Grid gap="xl" columns={1} lgColumns={2} marginTop="xl">
              <DistributionChart
                title={t("logs.detail.bpiDist")}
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
                myData={rankData}
                isLoading={isLoading}
                getColor={(l) => RANK_COLORS[l]}
              />
            </Grid>
            <Text as="div" variant="inherit" marginTop="xl">
              <LogRadarGrowth
                userId={userId}
                version={version}
                periodKey={type === "batch" ? batchId : date}
                type={type === "batch" ? "batch" : apiType}
                groupedBy={groupedBy}
                onOpenCategoryList={handleOpenRadarCategory}
              />
            </Text>
          </div>
          <div
            ref={rankRef}
            className={cn(
              "mt-4 flex flex-col gap-4",
              isModalOpen ? "p-4" : "p-0",
            )}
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
          </div>
          {overtakenSongs && overtakenSongs.length > 0 && (
            <div className={cn("mt-4", isModalOpen ? "p-4" : "p-0")}>
              <LogRank
                isSharing={isModalOpen}
                details={details.songs}
                type="overtake"
                userId={userId}
                version={version}
                onScoreSaved={() => mutate()}
              />
            </div>
          )}
          {versionOvertakenSongs && versionOvertakenSongs.length > 0 && (
            <div className={cn("mt-4", isModalOpen ? "p-4" : "p-0")}>
              <LogRank
                isSharing={isModalOpen}
                details={details.songs}
                type="versionOvertake"
                userId={userId}
                version={version}
                onScoreSaved={() => mutate()}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent
          value="songs"
          className="mt-4 p-0 focus-visible:outline-none"
        >
          <BatchSongsTable
            songs={details.songs}
            userId={userId}
            version={version}
            listRef={listRef}
            onScoreSaved={() => mutate()}
          />
        </TabsContent>

        {showPerformanceTab && (
          <TabsContent
            value="performance"
            className="mt-0 py-6 focus-visible:outline-none"
          >
            <PerformanceTab
              userId={userId}
              version={version}
              date={date}
              canImport={!isPublicPage}
              active={activeTab === "performance"}
              onOpenSongs={handleOpenUpdatedSongs}
            />
          </TabsContent>
        )}
      </Tabs>

      {!isPublicPage && type === "batch" && (
        <BatchDeleteSection
          userId={userId ?? ""}
          batchId={batchId ?? ""}
          version={version ?? ""}
          isLatest={!details.pagination.next}
        />
      )}
    </Stack>
  );
};

export default LogsDetailContent;
