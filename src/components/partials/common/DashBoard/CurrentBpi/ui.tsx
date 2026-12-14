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
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { cn } from "@/lib/utils";
import type { TotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import CurrentBpiSkeleton from "./skeleton";
import CalendarPicker from "./calendar";
import RatchetHistoryDialog from "../Dialogs/RatchetHistory";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface HistoricalComparisonData {
  stats?: TotalBpiStats;
  isLoading: boolean;
  defaultCompareDate?: string;
}

interface CurrentBpiCardProps {
  currentStats?: TotalBpiStats;
  activeDates: string[];
  isActiveDatesLoading: boolean;
  isLoading: boolean;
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
    <div className="mt-5 min-h-10.5">
      {effectiveDate ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg border px-3 py-2 transition-all",
            selectedDate
              ? "border-bpim-primary/30 bg-bpim-primary/5"
              : "border-bpim-border bg-bpim-surface-2/60",
          )}
        >
          <Inline gap="md" align="center" noShrink>
            <HistoryIcon className="size-3 text-bpim-muted" />
            <Text
              variant="inherit"
              size="11px"
              weight="bold"
              color="muted"
              family="mono"
            >
              {dayjs(effectiveDate).format("YYYY-MM-DD")}
            </Text>
          </Inline>
          <Inline gap="lg" align="center" grow>
            {comparison.isLoading ? (
              <Skeleton className="h-4 w-24" />
            ) : (
              comparison.stats && (
                <>
                  <Text variant="muted" family="mono">
                    {comparison.stats.totalBpi.toFixed(2)}
                  </Text>
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "flex items-center gap-1 font-mono text-sm font-bold",
                      delta! > 0
                        ? "text-bpim-success"
                        : delta! < 0
                          ? "text-bpim-danger"
                          : "text-bpim-muted",
                    )}
                  >
                    {delta! > 0 ? (
                      <TrendingUpIcon className="size-3.5" />
                    ) : delta! < 0 ? (
                      <TrendingDownIcon className="size-3.5" />
                    ) : null}
                    {delta! > 0 ? "+" : ""}
                    {delta!.toFixed(2)}
                  </Text>
                </>
              )
            )}
          </Inline>
          {selectedDate && (
            <Button
              onClick={() => onDateSelect(null)}
              foreground="muted"
              hoverForeground="danger"
              marginLeft="auto"
              padding="xs"
            >
              <XIcon className="size-3.5" />
            </Button>
          )}
        </div>
      ) : (
        <Inline
          height="full"
          borderStyle="dashed"
          borderColor="muted"
          gap="none"
          align="center"
          justify="center"
          radius="lg"
          border="default"
          paddingY="comfortable"
        >
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="bold"
            color="muted-40"
          >
            {t("dashboard.currentBpi.setDateHint")}
          </Text>
        </Inline>
      )}
    </div>
  );
};

const CurrentBpiCard = ({
  currentStats,
  activeDates,
  isActiveDatesLoading,
  isLoading,
  selectedDate,
  onDateSelect,
  historicalComparison,
  areaRank,
  ratchetHistory,
}: CurrentBpiCardProps) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const { t } = useTranslation();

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

  return (
    <DashboardCard
      className={cn(
        "transition-all duration-300",
        selectedDate && "ring-1 ring-bpim-primary/30 bg-bpim-primary/5",
      )}
    >
      <Inline gap="none" align="start" justify="between">
        <Text variant="inherit" size="sm" weight="bold" color="muted">
          {t("dashboard.currentBpi.label")}
        </Text>

        <Inline gap="xs" align="center">
          <Button
            variant="ghost"
            size="icon-sm"
            transition="transform"
            activeScale="xs"
            title={t("dashboard.currentBpi.ratchetHistory.trigger")}
            onClick={() => ratchetHistory.onOpenChange(true)}
          >
            <ChartSplineIcon className="size-4" />
          </Button>

          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={selectedDate ? "default" : "ghost"}
                size="icon-sm"
                aria-label={t("common.openCalendar")}
                className={cn("", selectedDate && "shadow-bpim-primary/20")}
                transition={"transform"}
                activeScale={"xs"}
                shadow={selectedDate ? "sm" : undefined}
              >
                <CalendarIcon className="size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-1 shadow-xl">
              {isActiveDatesLoading ? (
                <Inline
                  height="40"
                  gap="none"
                  align="center"
                  justify="center"
                  paddingX="4xl"
                >
                  <Skeleton className="h-3 w-24" />
                </Inline>
              ) : (
                <Stack gap="none">
                  <Inline
                    borderSide="bottom"
                    paddingBottom="md"
                    gap="sm"
                    align="center"
                    border="default"
                    paddingX="xs"
                    marginBottom="md"
                  >
                    <HistoryIcon className="size-3 text-bpim-primary" />
                    <Text
                      variant="inherit"
                      size="xs"
                      weight="bold"
                      color="text"
                      tracking="tight"
                      transform="uppercase"
                    >
                      {t("dashboard.currentBpi.compareHistory")}
                    </Text>
                  </Inline>

                  <CalendarPicker
                    activeDates={activeDateSet}
                    selectedDate={selectedDate}
                    onSelect={(date) => {
                      onDateSelect(date === selectedDate ? null : date);
                      setCalendarOpen(false);
                    }}
                    initialMonth={initialMonth}
                  />
                </Stack>
              )}
            </PopoverContent>
          </Popover>
        </Inline>
      </Inline>

      <Inline gap="xl" align="start" marginTop="xl">
        <div>
          <Text
            variant="inherit"
            size="5xl"
            weight="bold"
            color="text"
            leading="none"
            tracking="tighter"
            family="mono"
            tabular
          >
            {bpi.toFixed(2)}
          </Text>
        </div>
        <Stack gap="xs">
          <Text
            variant="inherit"
            size="10px"
            weight="bold"
            color="muted"
            tracking="widest"
          >
            {t("dashboard.currentBpi.estimatedRank")}
          </Text>
          <Text variant="inherit" size="xl" weight="bold" color="text">
            ~{rank.toLocaleString()}
            <Text
              variant="inherit"
              size="sm"
              weight="normal"
              color="muted"
              marginStart="xs"
            >
              {t("dashboard.currentBpi.rankUnit")}
            </Text>
          </Text>
        </Stack>
        {areaRank?.areaRank != null &&
          areaRank.area != null &&
          areaRank.totalInArea != null && (
            <Stack gap="xs">
              <Text
                variant="inherit"
                size="10px"
                weight="bold"
                color="muted"
                tracking="widest"
              >
                {areaRank.area}
              </Text>
              <AreaRankBadge
                area={areaRank.area}
                areaRank={areaRank.areaRank}
                totalInArea={areaRank.totalInArea}
              />
            </Stack>
          )}
      </Inline>

      <HistoricalComparison
        bpi={bpi}
        selectedDate={selectedDate}
        onDateSelect={onDateSelect}
        comparison={historicalComparison}
      />

      <RatchetHistoryDialog
        isOpen={ratchetHistory.isOpen}
        onOpenChange={ratchetHistory.onOpenChange}
        data={ratchetHistory.data}
        isLoading={ratchetHistory.isLoading}
        groupBy={ratchetHistory.groupBy}
        onGroupByChange={ratchetHistory.onGroupByChange}
      />
    </DashboardCard>
  );
};

export default CurrentBpiCard;
