"use client";

import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import { List, useListRef } from "react-window";
import type { RowComponentProps } from "react-window";
import { useRouter } from "next/router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import { useIidxTowerRanking } from "@/hooks/stats/useIidxTowerRanking";
import { useTranslation } from "@/hooks/common/useTranslation";
import TowerRankingRow from "./row";
import { Skeleton } from "@/components/ui/skeleton";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import type {
  TowerPeriod,
  TowerType,
  TowerRankingEntry,
} from "@/types/users/ranking";
import type { TranslationKey } from "@/lib/i18n/translations";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const ITEM_SIZE = 58;

const PERIODS: { value: TowerPeriod; labelKey: TranslationKey }[] = [
  { value: "day", labelKey: "towerRanking.period.day" },
  { value: "week", labelKey: "towerRanking.period.week" },
  { value: "month", labelKey: "towerRanking.period.month" },
];

const TOWER_TYPES: { value: TowerType; labelKey: TranslationKey }[] = [
  { value: "total", labelKey: "towerRanking.kind.total" },
  { value: "key", labelKey: "towerRanking.kind.key" },
  { value: "scratch", labelKey: "towerRanking.kind.scratch" },
];

function getPeriodRange(
  period: TowerPeriod,
  date: string,
  locale = "ja",
): { startDate: string; endDate: string; label: string } {
  const d = dayjs(date);
  if (period === "week") {
    const dow = d.day();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const monday = d.add(mondayOffset, "day");
    const sunday = monday.add(6, "day");
    return {
      startDate: monday.format("YYYY-MM-DD"),
      endDate: sunday.format("YYYY-MM-DD"),
      label: `${monday.format("YYYY/MM/DD")} 〜 ${sunday.format("MM/DD")}`,
    };
  }
  if (period === "month") {
    return {
      startDate: d.startOf("month").format("YYYY-MM-DD"),
      endDate: d.endOf("month").format("YYYY-MM-DD"),
      label: new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "long",
      }).format(d.toDate()),
    };
  }
  return {
    startDate: date,
    endDate: date,
    label: d.format("YYYY/MM/DD"),
  };
}

function navigateDate(
  period: TowerPeriod,
  date: string,
  direction: -1 | 1,
): string {
  const d = dayjs(date);
  if (period === "day") return d.add(direction, "day").format("YYYY-MM-DD");
  if (period === "week")
    return d.add(direction * 7, "day").format("YYYY-MM-DD");
  return d.add(direction, "month").format("YYYY-MM-DD");
}

function isNextDisabled(period: TowerPeriod, date: string): boolean {
  const today = dayjs().format("YYYY-MM-DD");
  const next = navigateDate(period, date, 1);
  const { startDate } = getPeriodRange(period, next);
  return startDate > today;
}

interface RowData {
  rankings: TowerRankingEntry[];
  onRowClick: (userId: string) => void;
}

const VirtualRow = ({
  index,
  style,
  ariaAttributes,
  rankings,
  onRowClick,
}: RowComponentProps<RowData>) => {
  const entry = rankings[index];
  return (
    <div
      style={{
        ...style,
        paddingLeft: 8,
        paddingRight: 8,
        paddingTop: 3,
        paddingBottom: 3,
      }}
      {...ariaAttributes}
    >
      <TowerRankingRow entry={entry} onClick={onRowClick} />
    </div>
  );
};

interface TowerRankingProps {
  version: string;
}

const TowerRanking = ({ version }: TowerRankingProps) => {
  const { t: translate, locale } = useTranslation();
  const router = useRouter();
  const today = dayjs().format("YYYY-MM-DD");

  const period = ((router.query.towerPeriod as string) || "day") as TowerPeriod;
  const towerType = ((router.query.towerType as string) ||
    "total") as TowerType;
  const selectedDate = (router.query.towerDate as string) || today;

  const { label } = getPeriodRange(period, selectedDate, locale);

  const { data, isLoading, isError } = useIidxTowerRanking({
    version,
    period,
    date: selectedDate,
  });

  const sortedRankings = useMemo(() => {
    if (!data) return [];
    const sorted = [...data.rankings].sort((a, b) => {
      const av =
        towerType === "key"
          ? a.keyCount
          : towerType === "scratch"
            ? a.scratchCount
            : a.totalCount;
      const bv =
        towerType === "key"
          ? b.keyCount
          : towerType === "scratch"
            ? b.scratchCount
            : b.totalCount;
      return bv - av;
    });
    return sorted.map((e, i) => ({ ...e, rank: i + 1 }));
  }, [data, towerType]);

  const selfRank = useMemo(
    () => sortedRankings.find((e) => e.isSelf)?.rank ?? 0,
    [sortedRankings],
  );

  const listRef = useListRef(null);
  const hasScrolled = useRef(false);

  useEffect(() => {
    hasScrolled.current = false;
  }, [period, selectedDate, towerType]);

  useEffect(() => {
    if (sortedRankings.length > 0 && !hasScrolled.current) {
      const selfIndex = sortedRankings.findIndex((e) => e.isSelf);
      if (selfIndex >= 0) {
        hasScrolled.current = true;
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            listRef.current?.scrollToRow({ index: selfIndex, align: "center" });
          });
        });
      }
    }
  }, [sortedRankings, listRef]);

  const pushQuery = (patch: Record<string, string>) => {
    router.push({ query: { ...router.query, ...patch } }, undefined, {
      shallow: true,
    });
  };

  const handlePeriodChange = (p: TowerPeriod) => {
    pushQuery({ towerPeriod: p, towerDate: today });
  };

  const handleTypeChange = (t: TowerType) => {
    pushQuery({ towerType: t });
  };

  const handleDateChange = (d: string) => {
    if (d > today) return;
    pushQuery({ towerDate: d });
  };

  const handlePrev = () => {
    pushQuery({ towerDate: navigateDate(period, selectedDate, -1) });
  };

  const handleNext = () => {
    if (!isNextDisabled(period, selectedDate)) {
      pushQuery({ towerDate: navigateDate(period, selectedDate, 1) });
    }
  };

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleRowClick = useCallback(
    (userId: string) => {
      setSelectedUserId(userId);
      setIsModalOpen(true);
    },
    [setSelectedUserId, setIsModalOpen],
  );

  const rowProps: RowData = useMemo(
    () => ({ rankings: sortedRankings, onRowClick: handleRowClick }),
    [sortedRankings, handleRowClick],
  );

  return (
    <Flex direction="col" gap={3}>
      <Flex direction="col" gap={1}>
        <Text as="label" fontSize="xs" fontWeight="bold" color="bpim-muted">
          Period
        </Text>
        <SegmentedControl
          fullWidth
          label="Period"
          value={period}
          onChange={handlePeriodChange}
          options={PERIODS.map((p) => ({
            value: p.value,
            label: translate(p.labelKey),
          }))}
        />
      </Flex>

      <Flex direction="col" gap={1}>
        <Text as="label" fontSize="xs" fontWeight="bold" color="bpim-muted">
          Type
        </Text>
        <SegmentedControl
          fullWidth
          label="Type"
          value={towerType}
          onChange={handleTypeChange}
          options={TOWER_TYPES.map((t) => ({
            value: t.value,
            label: translate(t.labelKey),
          }))}
        />
      </Flex>

      <Flex align="center" gap={2}>
        <Box
          asChild
          h={8}
          w={8}
          shrink={0}
          borderColor="bpim-border"
          bg="bpim-surface-2/40"
        >
          <Button
            variant="outline"
            size="icon"
            aria-label={translate("common.pagination.prev")}
            onClick={handlePrev}
          >
            <Box as={ChevronLeft} h={4} w={4} />
          </Button>
        </Box>

        <Flex flex={1} align="center" justify="center">
          {period === "day" ? (
            <Box
              asChild
              w="full"
              rounded="md"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/40"
              px={2}
              py={1}
              textAlign="center"
              fontSize="xs"
              fontWeight="bold"
              color="bpim-text"
              _focus={{ outline: "none", ring: 1, ringColor: "bpim-primary" }}
            >
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </Box>
          ) : (
            <Text fontSize="xs" fontWeight="bold" color="bpim-text">
              {label}
            </Text>
          )}
        </Flex>

        <Box
          asChild
          h={8}
          w={8}
          shrink={0}
          borderColor="bpim-border"
          bg="bpim-surface-2/40"
        >
          <Button
            variant="outline"
            size="icon"
            aria-label={translate("common.pagination.next")}
            onClick={handleNext}
            disabled={isNextDisabled(period, selectedDate)}
          >
            <Box as={ChevronRight} h={4} w={4} />
          </Button>
        </Box>
      </Flex>

      {selfRank > 0 && (
        <Box
          rounded="xl"
          border
          borderColor="bpim-muted/20"
          bg="bpim-overlay/40"
          p={4}
          shadow="sm"
        >
          <Flex align="center" justify="between">
            <Text as="p" color="bpim-muted">
              {translate("ranking.selfRank.outOf")}
              {data?.totalCount ?? 0}
              {translate("ranking.selfRank.people")}
            </Text>
            <Box textAlign="right">
              <Text fontSize="xs" color="bpim-muted">
                {translate("ranking.selfRank.label")}
              </Text>
              <Box
                fontFamily="mono"
                fontSize="xl"
                fontWeight="bold"
                color="bpim-text"
              >
                <Text color="bpim-primary">{selfRank}</Text>
                <Text ml={0.5} fontSize="sm">
                  {translate("ranking.selfRank.suffix")}
                </Text>
              </Box>
            </Box>
          </Flex>
        </Box>
      )}

      {isLoading ? (
        <Flex direction="col" gap={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Box asChild key={i} h={13} w="full" rounded="lg">
              <Skeleton />
            </Box>
          ))}
        </Flex>
      ) : isError ? (
        <FetchErrorState error={isError} />
      ) : sortedRankings.length === 0 ? (
        <Flex
          align="center"
          justify="center"
          rounded="xl"
          border
          borderColor="bpim-border"
          py={12}
          fontSize="sm"
          color="bpim-muted"
        >
          {translate("towerRanking.noData")}
        </Flex>
      ) : (
        <Box asChild rounded="xl" border borderColor="bpim-border">
          <List
            listRef={listRef}
            rowComponent={VirtualRow}
            rowCount={sortedRankings.length}
            rowHeight={ITEM_SIZE}
            rowProps={rowProps}
            defaultHeight={500}
            overscanCount={5}
            style={{ height: "calc(100svh - 480px)", minHeight: "300px" }}
          />
        </Box>
      )}

      {selectedUserId && (
        <RivalComparisonModal
          rivalId={selectedUserId}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          viewerRadar={data?.viewerRadar ?? {}}
        />
      )}
    </Flex>
  );
};

export default TowerRanking;
