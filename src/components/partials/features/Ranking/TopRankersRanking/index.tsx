"use client";

import { useCallback, useMemo, useState } from "react";
import { List } from "react-window";
import type { RowComponentProps } from "react-window";
import { useRouter } from "next/router";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FilterCheckboxGroup,
  FilterSelect,
} from "@/components/partials/common/ListControls/FilterControls";
import ScrollStrip from "@/components/ui/complex/layout/scroll-strip/scroll-strip";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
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
import SelfRankCard from "@/components/partials/common/SelfRank";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
      paddingRight: 4,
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
  const { t } = useTranslation();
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
    <Flex direction="col" gap={4}>
      <Flex direction="col" gap={2}>
        <FilterSelect
          label={t("ranking.filter.area")}
          value={area}
          onValueChange={(v) => pushQuery({ area: v })}
          options={TOP_RANKER_AREA_NAMES.map((name, areaId) => ({
            value: String(areaId),
            label: name,
          }))}
        />
        <Flex align="center" gapX={4} gapY={2} wrap="wrap" minH={8}>
          <FilterCheckboxGroup
            inline
            label={t("filter.label.difficulty")}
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
        </Flex>
        <ScrollStrip>
          <FilterCheckboxGroup
            inline
            label={t("filter.label.level")}
            items={ALL_LEVELS}
            selected={levels}
            onToggle={(lv) =>
              pushQuery({
                levels: toggleArrayItem(levels, lv).join(",") || undefined,
              })
            }
            getLabel={(lv) => `☆${lv}`}
          />
        </ScrollStrip>
      </Flex>

      <SelfRankCard rank={selfRank} total={data?.totalCount ?? 0} hue="rank" />

      {isLoading ? (
        <Flex direction="col" gap={2}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Box asChild key={i} h={13} w="full">
              <Skeleton shape="control" />
            </Box>
          ))}
        </Flex>
      ) : isError ? (
        <FetchErrorState error={isError} />
      ) : rankings.length === 0 ? (
        <Surface
          display="flex"
          variant="outline"
          padding="xl"
          align="center"
          justify="center"
          textStyle="lead"
          tone="muted"
        >
          {t("ranking.topRankers.noData")}
        </Surface>
      ) : (
        <List
          rowComponent={VirtualRow}
          rowCount={rankings.length}
          rowHeight={ITEM_SIZE}
          rowProps={rowProps}
          defaultHeight={500}
          overscanCount={5}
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
    </Flex>
  );
};

export default TopRankersRanking;
