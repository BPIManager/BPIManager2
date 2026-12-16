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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import TopRankersRankingRow from "./row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
      <DashCard padding="md" gap={3}>
        <FilterField
          label={t("ranking.filter.area")}
          htmlFor="top-rankers-area"
        >
          <Select value={area} onValueChange={(v) => pushQuery({ area: v })}>
            <Box asChild h={9} w="full" tone="default">
              <SelectTrigger id="top-rankers-area">
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box asChild tone="default">
              <SelectContent>
                {TOP_RANKER_AREA_NAMES.map((name, areaId) => (
                  <SelectItem key={areaId} value={String(areaId)}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Box>
          </Select>
        </FilterField>

        <Flex wrap="wrap" align="center" gap={6}>
          <FilterCheckboxGroup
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
          <FilterCheckboxGroup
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
      </DashCard>

      {selfRank > 0 && (
        <Surface padding="lg">
          <Flex align="center" justify="between">
            <Text as="p" tone="muted">
              {t("ranking.selfRank.outOf")}
              {data?.totalCount ?? 0}
              {t("ranking.selfRank.people")}
            </Text>
            <Box textAlign="right">
              <Text textStyle="body" tone="muted">
                {t("ranking.selfRank.label")}
              </Text>
              <Box textStyle="display" numeric tone="default">
                <Text tone="primary">{selfRank}</Text>
                <Text ml={0.5} textStyle="lead">
                  {t("ranking.selfRank.suffix")}
                </Text>
              </Box>
            </Box>
          </Flex>
        </Surface>
      )}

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
        <Surface asChild variant="outline" shape="card">
          <List
            rowComponent={VirtualRow}
            rowCount={rankings.length}
            rowHeight={ITEM_SIZE}
            rowProps={rowProps}
            defaultHeight={500}
            overscanCount={5}
            style={{ height: "calc(100svh - 520px)", minHeight: "300px" }}
          />
        </Surface>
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
