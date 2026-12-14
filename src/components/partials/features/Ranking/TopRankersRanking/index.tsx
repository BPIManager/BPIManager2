"use client";

import { useCallback, useMemo, useState } from "react";
import { List } from "react-window";
import type { RowComponentProps } from "react-window";
import { useRouter } from "next/router";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterCheckboxGroup } from "@/components/partials/common/ListControls/FilterControls";
import FilterField from "@/components/ui/complex/filter/filter-field";
import { getFilterLabels } from "@/components/ui/complex/filter/filter-labels";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import RivalComparisonModal from "@/components/partials/modal/RivalComparison";
import { ALL_DIFFICULTIES, ALL_LEVELS } from "@/constants/iidx/songLevels";
import {
  NATIONWIDE_AREA_ID,
  TOP_RANKER_AREA_NAMES,
} from "@/constants/iidx/topRankerAreas";
import { toggleArrayItem } from "@/hooks/common/useToggleArray";
import { useTopRankersRanking } from "@/hooks/stats/useTopRankersRanking";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import TopRankersRankingRow from "./row";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const ITEM_SIZE = 58;

interface RowData {
  rankings: TopRankersRankingEntry[];
  onRowClick: (userId: string) => void;
}

const VirtualRow = ({
  index,
  style,
  ariaAttributes,
  rankings,
  onRowClick,
}: RowComponentProps<RowData>) => (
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
    <TopRankersRankingRow entry={rankings[index]} onClick={onRowClick} />
  </div>
);

const csvNumbers = (v: unknown): number[] =>
  typeof v === "string" && v !== "" ? v.split(",").map(Number) : [];
const csvStrings = (v: unknown): string[] =>
  typeof v === "string" && v !== "" ? v.split(",") : [];

/** 県別（トップランカー）の1位保持数ランキング。エリアとレベル・難易度で数える譜面を絞れる */
const TopRankersRanking = ({ version }: { version: string }) => {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const labels = getFilterLabels(locale);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const area = (router.query.area as string) || String(NATIONWIDE_AREA_ID);
  const levels = csvNumbers(router.query.levels);
  const difficulties = csvStrings(router.query.difficulties);

  const { data, isLoading, isError } = useTopRankersRanking({
    version,
    area,
    levels,
    difficulties,
  });

  const pushQuery = (patch: Record<string, string | undefined>) => {
    router.push({ query: { ...router.query, ...patch } }, undefined, {
      shallow: true,
    });
  };

  const handleRowClick = useCallback((userId: string) => {
    setSelectedUserId(userId);
    setIsModalOpen(true);
  }, []);

  const rankings = useMemo(() => data?.rankings ?? [], [data?.rankings]);
  const rowProps: RowData = useMemo(
    () => ({ rankings, onRowClick: handleRowClick }),
    [rankings, handleRowClick],
  );
  const selfRank = data?.selfRank ?? 0;

  return (
    <Stack gap="xl">
      <FilterField label={t("ranking.filter.area")}>
        <Select value={area} onValueChange={(v) => pushQuery({ area: v })}>
          <SelectTrigger aria-label={t("ranking.filter.area")} className="h-9 w-full border-bpim-border bg-bpim-bg text-bpim-text focus:ring-blue-500">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
            {TOP_RANKER_AREA_NAMES.map((name, areaId) => (
              <SelectItem key={areaId} value={String(areaId)}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterField>

      <Inline gap="3xl" wrap align="center">
        <FilterCheckboxGroup
          label={labels.level}
          items={ALL_LEVELS}
          selected={levels}
          onToggle={(lv) =>
            pushQuery({
              levels: toggleArrayItem(levels, lv).join(",") || undefined,
            })
          }
          getLabel={(lv) => `☆${lv}`}
        />
        <FilterCheckboxGroup
          label={labels.difficulty}
          items={ALL_DIFFICULTIES}
          selected={difficulties}
          onToggle={(d) =>
            pushQuery({
              difficulties:
                toggleArrayItem(difficulties, d).join(",") || undefined,
            })
          }
          getLabel={(d) => d[0]}
        />
      </Inline>

      {selfRank > 0 && (
        <div className="rounded-xl border border-bpim-muted/20 bg-bpim-overlay/40 p-4 shadow-sm">
          <Inline gap="none" align="center" justify="between">
            <Text as="p" variant="inherit" size="base" color="muted">
              {t("ranking.selfRank.outOf")}
              {data?.totalCount ?? 0}
              {t("ranking.selfRank.people")}
            </Text>
            <Text as="div" variant="inherit" align="right">
              <Text variant="supporting">{t("ranking.selfRank.label")}</Text>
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
                  {t("ranking.selfRank.suffix")}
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
      ) : rankings.length === 0 ? (
        <Inline
          asChild
          align="center"
          justify="center"
          radius="card"
          border="default"
          paddingY="6xl"
        >
          <Text as="div" variant="muted">
            {t("ranking.topRankers.noData")}
          </Text>
        </Inline>
      ) : (
        <List
          rowComponent={VirtualRow}
          rowCount={rankings.length}
          rowHeight={ITEM_SIZE}
          rowProps={rowProps}
          defaultHeight={500}
          overscanCount={5}
          className="rounded-xl border border-bpim-border"
          style={{ height: "calc(100svh - 520px)", minHeight: "300px" }}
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

export default TopRankersRanking;
