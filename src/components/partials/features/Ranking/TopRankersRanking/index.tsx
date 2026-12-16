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
import type { TopRankersRankingEntry } from "@/types/users/ranking";
import TopRankersRankingRow from "./row";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
      <Flex direction="col" gap={1}>
        <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
          {t("ranking.filter.area")}
        </Text>
        <Select value={area} onValueChange={(v) => pushQuery({ area: v })}>
          <Box
            asChild
            h={9}
            w="full"
            borderColor="bpim-border"
            bg="bpim-bg"
            color="bpim-text"
            _focus={{ ringColor: "blue-500" }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
          </Box>
          <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
            <SelectContent>
              {TOP_RANKER_AREA_NAMES.map((name, areaId) => (
                <SelectItem key={areaId} value={String(areaId)}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Box>
        </Select>
      </Flex>

      <Flex wrap="wrap" align="center" gap={6}>
        <FilterCheckboxGroup
          label="LEVEL"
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
          label="DIFFICULTY"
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
              {t("ranking.selfRank.outOf")}
              {data?.totalCount ?? 0}
              {t("ranking.selfRank.people")}
            </Text>
            <Box textAlign="right">
              <Text fontSize="xs" color="bpim-muted">
                {t("ranking.selfRank.label")}
              </Text>
              <Box
                fontFamily="mono"
                fontSize="xl"
                fontWeight="bold"
                color="bpim-text"
              >
                <Text color="bpim-primary">{selfRank}</Text>
                <Text ml={0.5} fontSize="sm">
                  {t("ranking.selfRank.suffix")}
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
      ) : rankings.length === 0 ? (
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
          {t("ranking.topRankers.noData")}
        </Flex>
      ) : (
        <Box asChild rounded="xl" border borderColor="bpim-border">
          <List
            rowComponent={VirtualRow}
            rowCount={rankings.length}
            rowHeight={ITEM_SIZE}
            rowProps={rowProps}
            defaultHeight={500}
            overscanCount={5}
            style={{ height: "calc(100svh - 520px)", minHeight: "300px" }}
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

export default TopRankersRanking;
