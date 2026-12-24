"use client";

import { useState, useMemo } from "react";
import {
  CalendarIcon,
  XIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  HistoryIcon,
  ChartSplineIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import type { BpiTrailPoint } from "@/components/ui/complex/media/bpi-trail/bpi-trail";
import BpiPoster from "@/components/ui/complex/iidx/bpi-poster/bpi-poster";
import type { TotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import AlertDot from "@/components/ui/complex/feedback/alert-dot/alert-dot";
import CurrentBpiSkeleton from "./skeleton";
import CalendarPicker from "./calendar";
import RatchetHistoryDialog from "../Dialogs/RatchetHistory";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

interface HistoricalComparisonData {
  stats?: TotalBpiStats;
  isLoading: boolean;
  defaultCompareDate?: string;
}

interface CurrentBpiCardProps {
  /** カードの地に描く総合BPIの推移 */
  trail?: BpiTrailPoint[];
  /** 総合BPIの母数にした譜面の範囲（例: "☆11+☆12"） */
  scopeLabel: string;
  currentStats?: TotalBpiStats;
  activeDates: string[];
  isActiveDatesLoading: boolean;
  isLoading: boolean;
  /** 絞り込みを変えた直後で、前の条件の値を出している */
  isStale: boolean;
  selectedDate: string | null;
  onDateSelect: (date: string | null) => void;
  historicalComparison: HistoricalComparisonData;
  areaRank?: {
    area: string | null;
    areaRank: number | null;
    totalInArea: number | null;
  } | null;
  ratchetHistory: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    data?: BpiHistoryItem[];
    isLoading: boolean;
    groupBy: StatsGroupBy;
    onGroupByChange: (g: StatsGroupBy) => void;
    /** 推定値がベスト値を下回っている。開くボタンに印を付ける */
    hasGap: boolean;
  };
}

const HistoricalComparison = ({
  bpi,
  selectedDate,
  onDateSelect,
  comparison,
}: {
  bpi: number;
  selectedDate: string | null;
  onDateSelect: (date: string | null) => void;
  comparison: HistoricalComparisonData;
}) => {
  const { t } = useTranslation();
  const effectiveDate = selectedDate ?? comparison.defaultCompareDate ?? null;
  const delta =
    effectiveDate && comparison.stats != null
      ? bpi - comparison.stats.totalBpi
      : null;

  return (
    <Box minH={5}>
      {effectiveDate ? (
        <Flex align="center" wrap="wrap" gapX={3} gapY={1}>
          <Flex align="center" gap={2} shrink={0}>
            <Box as={HistoryIcon} size={3} tone="muted" />
            <Text textStyle="bodyStrong" numeric tone="muted">
              {dayjs(effectiveDate).format("YYYY-MM-DD")}
            </Text>
          </Flex>
          <Flex align="center" gap={3}>
            {comparison.isLoading ? (
              <Box asChild h={4} w={24}>
                <Skeleton />
              </Box>
            ) : (
              comparison.stats && (
                <>
                  <Text textStyle="lead" numeric tone="muted">
                    {comparison.stats.totalBpi.toFixed(2)}
                  </Text>
                  <Flex
                    as="span"
                    align="center"
                    gap={1}
                    textStyle="heading"
                    numeric
                    tone={
                      delta! > 0 ? "success" : delta! < 0 ? "danger" : "muted"
                    }
                  >
                    {delta! > 0 ? (
                      <Box as={TrendingUpIcon} size={3.5} />
                    ) : delta! < 0 ? (
                      <Box as={TrendingDownIcon} size={3.5} />
                    ) : null}
                    {delta! > 0 ? "+" : ""}
                    {delta!.toFixed(2)}
                  </Flex>
                </>
              )
            )}
          </Flex>
          {selectedDate && (
            <Surface
              variant="ghost"
              padding="xs"
              interactive
              hoverTone="danger"
              as="button"
              onClick={() => onDateSelect(null)}
              ml="auto"
              tone="muted"
            >
              <Box as={XIcon} size={3.5} />
            </Surface>
          )}
        </Flex>
      ) : (
        <Surface
          variant="dashed"
          display="flex"
          h="full"
          align="center"
          justify="center"
        >
          <Text textStyle="label" tone="subtle">
            {t("dashboard.currentBpi.setDateHint")}
          </Text>
        </Surface>
      )}
    </Box>
  );
};

const CurrentBpiCard = ({
  trail,
  scopeLabel,
  currentStats,
  activeDates,
  isActiveDatesLoading,
  isLoading,
  isStale,
  selectedDate,
  onDateSelect,
  historicalComparison,
  areaRank,
  ratchetHistory,
}: CurrentBpiCardProps) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const { t, tFormat } = useTranslation();

  const bpi = currentStats?.totalBpi ?? -15;
  const rank = currentStats?.estimatedRank ?? 0;

  const activeDateSet = new Set(
    activeDates.map((d) => dayjs(d).format("YYYY-MM-DD")),
  );

  const initialMonth = useMemo(() => {
    const targetDate =
      selectedDate ||
      (activeDates.length > 0 ? activeDates[activeDates.length - 1] : null);

    if (!targetDate) return undefined;

    const target = dayjs(targetDate);
    return {
      year: target.year(),
      month: target.month(),
    };
  }, [selectedDate, activeDates]);

  if (isLoading) return <CurrentBpiSkeleton />;

  const historyTrigger = t("dashboard.currentBpi.ratchetHistory.trigger");
  const historyLabel = ratchetHistory.hasGap
    ? `${historyTrigger}: ${t("dashboard.currentBpi.ratchetHistory.gapAlert")}`
    : historyTrigger;

  return (
    <>
      <BpiPoster
        label={tFormat("dashboard.currentBpi.label", { scope: scopeLabel })}
        bpi={bpi}
        prevBpi={historicalComparison.stats?.totalBpi}
        stale={isStale}
        trail={trail}
        actions={
          <>
            <Box position="relative">
              <Button
                variant="ghost"
                size="icon-sm"
                title={historyLabel}
                aria-label={historyLabel}
                onClick={() => ratchetHistory.onOpenChange(true)}
              >
                <Box as={ChartSplineIcon} size={4} />
              </Button>
              {ratchetHistory.hasGap && <AlertDot />}
            </Box>

            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant={selectedDate ? "outline" : "ghost"}
                  size="icon-sm"
                  aria-label={t("common.openCalendar")}
                >
                  <Box as={CalendarIcon} size={4} />
                </Button>
              </PopoverTrigger>
              <Box asChild w="auto" pad="xs">
                <PopoverContent align="end">
                  {isActiveDatesLoading ? (
                    <Flex h={40} align="center" justify="center" padX="2xl">
                      <Box asChild h={3} w={24}>
                        <Skeleton />
                      </Box>
                    </Flex>
                  ) : (
                    <Flex gap={2} direction="col">
                      <Flex
                        align="center"
                        gap={1.5}
                        rule="bottom"
                        padX="xs"
                        padB="sm"
                      >
                        <Box as={HistoryIcon} size={3} tone="primary" />
                        <Text textStyle="bodyStrong" tone="default">
                          {t("dashboard.currentBpi.compareHistory")}
                        </Text>
                      </Flex>

                      <CalendarPicker
                        activeDates={activeDateSet}
                        selectedDate={selectedDate}
                        onSelect={(date) => {
                          onDateSelect(date === selectedDate ? null : date);
                          setCalendarOpen(false);
                        }}
                        initialMonth={initialMonth}
                      />
                    </Flex>
                  )}
                </PopoverContent>
              </Box>
            </Popover>
          </>
        }
        aside={
          <>
            <Flex direction="col" gap={0.5}>
              <Text textStyle="label">
                {t("dashboard.currentBpi.estimatedRank")}
              </Text>
              <Flex align="baseline" gap={0.5} whitespace="nowrap">
                <Text textStyle="displayTight" numeric>
                  <RollingNumber value={rank.toLocaleString()} />
                </Text>
                <Text textStyle="bodyStrong">
                  {t("dashboard.currentBpi.rankUnit")}
                </Text>
              </Flex>
            </Flex>
            {areaRank?.areaRank != null &&
              areaRank.area != null &&
              areaRank.totalInArea != null && (
                <Flex direction="col" gap={0.5} align="start">
                  <Text textStyle="label">{areaRank.area}</Text>
                  <AreaRankBadge
                    solid
                    area={areaRank.area}
                    areaRank={areaRank.areaRank}
                    totalInArea={areaRank.totalInArea}
                  />
                </Flex>
              )}
          </>
        }
        footer={
          <HistoricalComparison
            bpi={bpi}
            selectedDate={selectedDate}
            onDateSelect={onDateSelect}
            comparison={historicalComparison}
          />
        }
      />

      <RatchetHistoryDialog
        scopeLabel={scopeLabel}
        isOpen={ratchetHistory.isOpen}
        onOpenChange={ratchetHistory.onOpenChange}
        data={ratchetHistory.data}
        isLoading={ratchetHistory.isLoading}
        groupBy={ratchetHistory.groupBy}
        onGroupByChange={ratchetHistory.onGroupByChange}
      />
    </>
  );
};

export default CurrentBpiCard;
