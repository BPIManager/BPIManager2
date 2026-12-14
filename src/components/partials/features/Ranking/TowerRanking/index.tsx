"use client";

import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import { List, useListRef } from "react-window";
import type { RowComponentProps } from "react-window";
import { useRouter } from "next/router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { useIidxTowerRanking } from "@/hooks/stats/useIidxTowerRanking";
import { useTranslation } from "@/hooks/common/useTranslation";
import TowerRankingRow from "./row";
import { Skeleton } from "@/components/ui/skeleton";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import type {
  TowerPeriod,
  TowerType,
  TowerRankingEntry,
} from "@/types/users/ranking";
import type { TranslationKey } from "@/lib/i18n/translations";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack gap="lg">
      <Stack gap="xs">
        <Text
          as="label"
          variant="inherit"
          size="10px"
          weight="bold"
          tracking="widest"
          color="muted"
          transform="uppercase"
        >
          Period
        </Text>
        <Inline
          overflow="hidden"
          gap="none"
          align="stretch"
          radius="lg"
          border="default"
        >
          {PERIODS.map((p, i) => (
            <Button
              key={p.value}
              type="button"
              onClick={() => handlePeriodChange(p.value)}
              grow={true}
              paddingY={"sm"}
              textSize={"xs"}
              textWeight={"bold"}
              transition={"colors"}
              borderSide={i > 0 ? "start" : undefined}
              borderColor={i > 0 ? "default" : undefined}
              background={
                !(period === p.value)
                  ? "raised-soft"
                  : period === p.value
                    ? "primary"
                    : undefined
              }
              foreground={
                !(period === p.value)
                  ? "muted"
                  : period === p.value
                    ? "white"
                    : undefined
              }
              hoverBackground={
                !(period === p.value) ? "overlay-muted" : undefined
              }
            >
              {translate(p.labelKey)}
            </Button>
          ))}
        </Inline>
      </Stack>

      <Stack gap="xs">
        <Text
          as="label"
          variant="inherit"
          size="10px"
          weight="bold"
          tracking="widest"
          color="muted"
          transform="uppercase"
        >
          Type
        </Text>
        <Inline
          overflow="hidden"
          gap="none"
          align="stretch"
          radius="lg"
          border="default"
        >
          {TOWER_TYPES.map((t, i) => (
            <Button
              key={t.value}
              type="button"
              onClick={() => handleTypeChange(t.value)}
              grow={true}
              paddingY={"sm"}
              textSize={"xs"}
              textWeight={"bold"}
              transition={"colors"}
              borderSide={i > 0 ? "start" : undefined}
              borderColor={i > 0 ? "default" : undefined}
              background={
                !(towerType === t.value)
                  ? "raised-soft"
                  : towerType === t.value
                    ? "primary"
                    : undefined
              }
              foreground={
                !(towerType === t.value)
                  ? "muted"
                  : towerType === t.value
                    ? "white"
                    : undefined
              }
              hoverBackground={
                !(towerType === t.value) ? "overlay-muted" : undefined
              }
            >
              {translate(t.labelKey)}
            </Button>
          ))}
        </Inline>
      </Stack>

      <Inline gap="md" align="center">
        <Button
          variant="outline"
          size="icon"
          borderColor="default"
          background="raised-soft"
          height="8"
          width="8"
          noShrink
          aria-label={translate("common.pagination.prev")}
          onClick={handlePrev}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <Inline gap="none" align="center" justify="center" grow>
          {period === "day" ? (
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full rounded-md border border-bpim-border bg-bpim-surface-2/40 px-2 py-1 text-center text-xs font-bold text-bpim-text focus:outline-none focus:ring-1 focus:ring-bpim-primary"
            />
          ) : (
            <Text variant="strong-small">{label}</Text>
          )}
        </Inline>

        <Button
          variant="outline"
          size="icon"
          borderColor="default"
          background="raised-soft"
          height="8"
          width="8"
          noShrink
          aria-label={translate("common.pagination.next")}
          onClick={handleNext}
          disabled={isNextDisabled(period, selectedDate)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </Inline>

      {selfRank > 0 && (
        <div className="rounded-xl border border-bpim-muted/20 bg-bpim-overlay/40 p-4 shadow-sm">
          <Inline gap="none" align="center" justify="between">
            <Text as="p" variant="inherit" size="base" color="muted">
              {translate("ranking.selfRank.outOf")}
              {data?.totalCount ?? 0}
              {translate("ranking.selfRank.people")}
            </Text>
            <Text as="div" variant="inherit" align="right">
              <Text variant="supporting">
                {translate("ranking.selfRank.label")}
              </Text>
              <Text
                as="div"
                variant="inherit"
                family="mono"
                size="xl"
                weight="bold"
                color="text"
              >
                <Text variant="inherit" color="primary">
                  {selfRank}
                </Text>
                <Text variant="inherit" size="sm" marginStart="micro">
                  {translate("ranking.selfRank.suffix")}
                </Text>
              </Text>
            </Text>
          </Inline>
        </div>
      )}

      {isLoading ? (
        <Stack gap="md">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-13 w-full rounded-lg" />
          ))}
        </Stack>
      ) : isError ? (
        <FetchErrorState error={isError} />
      ) : sortedRankings.length === 0 ? (
        <Inline
          asChild
          align="center"
          justify="center"
          radius="card"
          border="default"
          paddingY="6xl"
        >
          <Text as="div" variant="muted">
            {translate("towerRanking.noData")}
          </Text>
        </Inline>
      ) : (
        <List
          listRef={listRef}
          rowComponent={VirtualRow}
          rowCount={sortedRankings.length}
          rowHeight={ITEM_SIZE}
          rowProps={rowProps}
          defaultHeight={500}
          overscanCount={5}
          className="rounded-xl border border-bpim-border"
          style={{ height: "calc(100svh - 480px)", minHeight: "300px" }}
        />
      )}

      {selectedUserId && (
        <RivalComparisonModal
          rivalId={selectedUserId}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          viewerRadar={data?.viewerRadar ?? {}}
        />
      )}
    </Stack>
  );
};

export default TowerRanking;
