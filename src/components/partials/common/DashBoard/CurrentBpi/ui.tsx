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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import type { TotalBpiStats } from "@/hooks/stats/useCurrentTotalBpi";
import { AreaRankBadge } from "@/components/ui/area-rank-badge";
import CurrentBpiSkeleton from "./skeleton";
import CalendarPicker from "./calendar";
import RatchetHistoryDialog from "../Dialogs/RatchetHistory";
import dayjs from "@/lib/dayjs";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box mt={5} minH={10.5}>
      {effectiveDate ? (
        <Flex
          align="center"
          gap={3}
          rounded="lg"
          border
          px={3}
          py={2}
          transition="all"
          borderColor={selectedDate ? "bpim-primary/30" : "bpim-border"}
          bg={selectedDate ? "bpim-primary/5" : "bpim-surface-2/60"}
        >
          <Flex align="center" gap={2} shrink={0}>
            <Box as={HistoryIcon} size={3} color="bpim-muted" />
            <Text
              fontFamily="mono"
              fontSize="xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {dayjs(effectiveDate).format("YYYY-MM-DD")}
            </Text>
          </Flex>
          <Flex align="center" gap={3} flex={1}>
            {comparison.isLoading ? (
              <Box asChild h={4} w={24}>
                <Skeleton />
              </Box>
            ) : (
              comparison.stats && (
                <>
                  <Text fontFamily="mono" fontSize="sm" color="bpim-muted">
                    {comparison.stats.totalBpi.toFixed(2)}
                  </Text>
                  <Flex
                    as="span"
                    align="center"
                    gap={1}
                    fontFamily="mono"
                    fontSize="sm"
                    fontWeight="bold"
                    color={
                      delta! > 0
                        ? "bpim-success"
                        : delta! < 0
                          ? "bpim-danger"
                          : "bpim-muted"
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
            <Box
              as="button"
              onClick={() => onDateSelect(null)}
              ml="auto"
              p={1}
              color="bpim-muted"
              _hover={{ color: "bpim-danger" }}
            >
              <Box as={XIcon} size={3.5} />
            </Box>
          )}
        </Flex>
      ) : (
        <Flex
          h="full"
          align="center"
          justify="center"
          rounded="lg"
          border
          borderStyle="dashed"
          borderColor="bpim-border/50"
          py={2.5}
        >
          <Text fontSize="2xs" color="bpim-muted/40" fontWeight="bold">
            {t("dashboard.currentBpi.setDateHint")}
          </Text>
        </Flex>
      )}
    </Box>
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
    <Box
      asChild
      transition="all"
      duration={300}
      ring={selectedDate ? 1 : undefined}
      ringColor={selectedDate ? "bpim-primary/30" : undefined}
      bg={selectedDate ? "bpim-primary/5" : undefined}
    >
      <DashCard>
        <Flex align="start" justify="between">
          <Text fontSize="sm" fontWeight="bold" color="bpim-muted">
            {t("dashboard.currentBpi.label")}
          </Text>

          <Flex align="center" gap={1}>
            <Box asChild transition="transform" _active={{ scale: 90 }}>
              <Button
                variant="ghost"
                size="icon-sm"
                title={t("dashboard.currentBpi.ratchetHistory.trigger")}
                onClick={() => ratchetHistory.onOpenChange(true)}
              >
                <Box as={ChartSplineIcon} size={4} />
              </Button>
            </Box>

            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Box
                  asChild
                  transition="transform"
                  shadow={selectedDate ? "sm" : undefined}
                  shadowColor={selectedDate ? "bpim-primary/20" : undefined}
                  _active={{ scale: 90 }}
                >
                  <Button
                    variant={selectedDate ? "default" : "ghost"}
                    size="icon-sm"
                    aria-label={t("common.openCalendar")}
                  >
                    <Box as={CalendarIcon} size={4} />
                  </Button>
                </Box>
              </PopoverTrigger>
              <Box asChild w="auto" p={1} shadow="xl">
                <PopoverContent align="end">
                  {isActiveDatesLoading ? (
                    <Flex h={40} align="center" justify="center" px={8}>
                      <Box asChild h={3} w={24}>
                        <Skeleton />
                      </Box>
                    </Flex>
                  ) : (
                    <Flex direction="col">
                      <Flex
                        mb={2}
                        align="center"
                        gap={1.5}
                        borderB
                        borderColor="bpim-border"
                        px={1}
                        pb={2}
                      >
                        <Box as={HistoryIcon} size={3} color="bpim-primary" />
                        <Text fontSize="xs" fontWeight="bold" color="bpim-text">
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
          </Flex>
        </Flex>

        <Flex mt={4} direction="row" align="start" gap={4}>
          <div>
            <Text
              fontFamily="mono"
              fontSize="5xl"
              fontWeight="bold"
              tabularNums
              leading="none"
              color="bpim-text"
            >
              {bpi.toFixed(2)}
            </Text>
          </div>
          <Flex direction="col" gap={1}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("dashboard.currentBpi.estimatedRank")}
            </Text>
            <Text fontSize="xl" fontWeight="bold" color="bpim-text">
              ~{rank.toLocaleString()}
              <Text ml={1} fontSize="sm" fontWeight="normal" color="bpim-muted">
                {t("dashboard.currentBpi.rankUnit")}
              </Text>
            </Text>
          </Flex>
          {areaRank?.areaRank != null &&
            areaRank.area != null &&
            areaRank.totalInArea != null && (
              <Flex direction="col" gap={1}>
                <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                  {areaRank.area}
                </Text>
                <AreaRankBadge
                  area={areaRank.area}
                  areaRank={areaRank.areaRank}
                  totalInArea={areaRank.totalInArea}
                />
              </Flex>
            )}
        </Flex>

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
      </DashCard>
    </Box>
  );
};

export default CurrentBpiCard;
