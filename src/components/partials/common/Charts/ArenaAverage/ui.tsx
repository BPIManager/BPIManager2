"use client";

import { useState, useMemo, memo } from "react";
import { ArenaAverageData } from "@/types/metrics/arena";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import { ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { RANK_THRESHOLDS } from "@/constants/theme/rankThreshold";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export type DisplayMetric = "exScore" | "rate" | "bpi";

type SortKey = "title" | (typeof A_RANKS)[number];
type SortOrder = "asc" | "desc";

export const getRankInfo = (rate: number) => {
  const ratio = rate / 100;
  const rank = RANK_THRESHOLDS.find((t) => ratio >= t.ratio);
  return rank || RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1];
};

/** DJ RANK ごとのマスの地色。数字の読みやすさを保つため薄く敷く */
export const RANK_TINT: Partial<Record<string, string>> = {
  "MAX-": "rgb(249 115 22 / 0.35)",
  AAA: "rgb(250 204 21 / 0.25)",
  AA: "rgb(74 222 128 / 0.16)",
  A: "rgb(59 130 246 / 0.16)",
};

const getBpiTint = (bpi: number): string | undefined => {
  if (bpi >= 100) return RANK_TINT["MAX-"];
  if (bpi >= 50) return RANK_TINT.AAA;
  if (bpi >= 20) return RANK_TINT.AA;
  if (bpi >= 0) return RANK_TINT.A;
  return undefined;
};

const SortIcon = ({
  k,
  sortKey,
  sortOrder,
}: {
  k: SortKey;
  sortKey: SortKey;
  sortOrder: SortOrder;
}) => {
  if (sortKey !== k)
    return <Box as={ArrowUpDown} ml={1} h={3} w={3} dim="strong" />;
  return sortOrder === "asc" ? (
    <Box as={ChevronUp} ml={1} h={3} w={3} tone="primary" />
  ) : (
    <Box as={ChevronDown} ml={1} h={3} w={3} tone="primary" />
  );
};

const ArenaRow = memo(function ArenaRow({
  item,
  displayMetric,
}: {
  item: ArenaAverageData;
  displayMetric: DisplayMetric;
}) {
  return (
    <TableRow>
      <Box asChild minW={36} maxW={50}>
        <TableCell sticky>
          <Flex direction="col" gap={0.5}>
            <Text truncate textStyle="bodyStrong" tone="default">
              {item.title}
            </Text>
            <Text textStyle="label" tone="muted">
              {item.difficulty}
            </Text>
          </Flex>
        </TableCell>
      </Box>

      {A_RANKS.map((rankName) => {
        const stats = item.averages[rankName];
        if (!stats) {
          return (
            <Box asChild key={rankName} textAlign="center" tone="subtle">
              <TableCell>-</TableCell>
            </Box>
          );
        }

        if (displayMetric === "bpi") {
          const bpi = stats.avgBpi;
          if (bpi === undefined) {
            return (
              <Box asChild key={rankName} textAlign="center" tone="subtle">
                <TableCell>-</TableCell>
              </Box>
            );
          }
          return (
            <Box asChild key={rankName} textAlign="center">
              <TableCell style={{ backgroundColor: getBpiTint(bpi) }}>
                <Text textStyle="heading" numeric tone="default">
                  {bpi.toFixed(1)}
                </Text>
              </TableCell>
            </Box>
          );
        }

        return (
          <Box asChild key={rankName} textAlign="center">
            <TableCell
              style={{
                backgroundColor: RANK_TINT[getRankInfo(stats.rate).label],
              }}
            >
              <Flex direction="col" align="center" gap={0}>
                {displayMetric === "exScore" ? (
                  <>
                    <Text textStyle="heading" numeric tone="default">
                      {Math.round(stats.avgExScore)}
                    </Text>
                    <Text textStyle="label" numeric tone="muted">
                      {stats.rate.toFixed(1)}%
                    </Text>
                  </>
                ) : (
                  <>
                    <Text textStyle="heading" numeric tone="default">
                      {stats.rate.toFixed(1)}%
                    </Text>
                    <Text textStyle="label" numeric tone="muted">
                      {Math.round(stats.avgExScore)}
                    </Text>
                  </>
                )}
              </Flex>
            </TableCell>
          </Box>
        );
      })}
    </TableRow>
  );
});

const ArenaAverageTable = ({
  data,
  displayMetric = "exScore",
}: {
  data: ArenaAverageData[];
  displayMetric?: DisplayMetric;
}) => {
  const { t } = useTranslation();
  const [sortKey, setSortKey] = useState<SortKey>("title");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [page, setPage] = useState(1);
  const [prevData, setPrevData] = useState(data);
  const PAGE_SIZE = 50;

  if (data !== prevData) {
    setPrevData(data);
    setPage(1);
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const sortedData = useMemo(() => {
    const sorted = [...data];
    sorted.sort((a, b) => {
      let valA: string | number;
      let valB: string | number;

      if (sortKey === "title") {
        valA = a.title;
        valB = b.title;
      } else {
        const statsA = a.averages[sortKey];
        const statsB = b.averages[sortKey];
        if (displayMetric === "bpi") {
          valA = statsA?.avgBpi ?? -999;
          valB = statsB?.avgBpi ?? -999;
        } else {
          valA = statsA?.rate ?? -1;
          valB = statsB?.rate ?? -1;
        }
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [data, sortKey, sortOrder, displayMetric]);

  const visibleData = useMemo(() => {
    return sortedData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  }, [sortedData, page]);

  return (
    <Flex w="full" direction="col" gap={4}>
      <Surface variant="plain" position="relative" overflow="hidden">
        <Box overflowX="auto">
          <Table>
            <TableHeader sticky>
              <TableRow>
                <TableHead sticky sortable onClick={() => handleSort("title")}>
                  <Flex align="center">
                    {t("arenaAverage.songTitle")}{" "}
                    <SortIcon
                      k="title"
                      sortKey={sortKey}
                      sortOrder={sortOrder}
                    />
                  </Flex>
                </TableHead>

                {A_RANKS.map((rank) => (
                  <Box asChild key={rank} minW={16} textAlign="center">
                    <TableHead sortable onClick={() => handleSort(rank)}>
                      <Flex direction="col" align="center" justify="center">
                        <span>{rank}</span>
                        <SortIcon
                          k={rank}
                          sortKey={sortKey}
                          sortOrder={sortOrder}
                        />
                      </Flex>
                    </TableHead>
                  </Box>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {visibleData.map((item) => (
                <ArenaRow
                  key={`${item.title}-${item.difficulty}`}
                  item={item}
                  displayMetric={displayMetric}
                />
              ))}
            </TableBody>
          </Table>
        </Box>
      </Surface>

      <Flex justify="center" padY="lg">
        <CustomPagination
          count={sortedData.length}
          pageSize={PAGE_SIZE}
          page={page}
          onPageChange={(p: number) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          isSticky={true}
        />
      </Flex>
    </Flex>
  );
};

export default ArenaAverageTable;
