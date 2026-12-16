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
import { cn } from "@/lib/utils";
import { ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { RANK_THRESHOLDS } from "@/constants/theme/rankThreshold";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export type DisplayMetric = "exScore" | "rate" | "bpi";

type SortKey = "title" | (typeof A_RANKS)[number];
type SortOrder = "asc" | "desc";

export const getRankInfo = (rate: number) => {
  const ratio = rate / 100;
  const rank = RANK_THRESHOLDS.find((t) => ratio >= t.ratio);
  return rank || RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1];
};

const getBpiColor = (bpi: number): { bg: string; text: string } => {
  if (bpi >= 100) return { bg: "bg-orange-500", text: "text-slate-950" };
  if (bpi >= 50) return { bg: "bg-yellow-400", text: "text-black" };
  if (bpi >= 20) return { bg: "bg-green-400", text: "text-slate-900" };
  if (bpi >= 0) return { bg: "bg-bpim-primary", text: "text-slate-900" };
  return { bg: "bg-slate-600", text: "text-bpim-text" };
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
    return <Box as={ArrowUpDown} ml={1} h={3} w={3} opacity={30} />;
  return sortOrder === "asc" ? (
    <Box as={ChevronUp} ml={1} h={3} w={3} color="bpim-primary" />
  ) : (
    <Box as={ChevronDown} ml={1} h={3} w={3} color="bpim-primary" />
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
    <Box
      asChild
      group
      borderColor="bpim-border"
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <TableRow>
        <Box
          asChild
          position="sticky"
          left={0}
          z={10}
          minW={50}
          maxW={62.5}
          bg="bpim-bg"
          p={3}
          shadow="[2px_0_5px_rgba(0,0,0,0.3)]"
          transition="colors"
          _groupHover={{ bg: "bpim-bg" }}
        >
          <TableCell>
            <Flex direction="col" gap={0.5}>
              <Text truncate fontSize="xs" fontWeight="bold" color="bpim-text">
                {item.title}
              </Text>
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
                {item.difficulty}
              </Text>
            </Flex>
          </TableCell>
        </Box>

        {A_RANKS.map((rankName) => {
          const stats = item.averages[rankName];
          if (!stats) {
            return (
              <Box
                asChild
                key={rankName}
                textAlign="center"
                color="bpim-subtle"
              >
                <TableCell>-</TableCell>
              </Box>
            );
          }

          if (displayMetric === "bpi") {
            const bpi = stats.avgBpi;
            if (bpi === undefined) {
              return (
                <Box
                  asChild
                  key={rankName}
                  textAlign="center"
                  color="bpim-subtle"
                >
                  <TableCell>-</TableCell>
                </Box>
              );
            }
            const { bg, text } = getBpiColor(bpi);
            return (
              <Box
                asChild
                key={rankName}
                textAlign="center"
                py={2}
                px={1}
                transition="opacity"
                _hover={{ opacity: 80 }}
              >
                <TableCell className={cn(bg, text)}>
                  <Text
                    fontFamily="mono"
                    fontSize="xs"
                    fontWeight="black"
                    leading="tight"
                  >
                    {bpi.toFixed(1)}
                  </Text>
                </TableCell>
              </Box>
            );
          }

          const rankInfo = getRankInfo(stats.rate);
          return (
            <Box
              asChild
              key={rankName}
              textAlign="center"
              py={2}
              px={1}
              transition="opacity"
              _hover={{ opacity: 80 }}
            >
              <TableCell className={cn(rankInfo.bg, rankInfo.text)}>
                <Flex direction="col" align="center" gap={0}>
                  {displayMetric === "exScore" ? (
                    <>
                      <Text
                        fontFamily="mono"
                        fontSize="xs"
                        fontWeight="black"
                        leading="tight"
                      >
                        {Math.round(stats.avgExScore)}
                      </Text>
                      <Text
                        fontFamily="mono"
                        fontSize="2xs"
                        fontWeight="bold"
                        opacity={70}
                      >
                        {stats.rate.toFixed(1)}%
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text
                        fontFamily="mono"
                        fontSize="xs"
                        fontWeight="black"
                        leading="tight"
                      >
                        {stats.rate.toFixed(1)}%
                      </Text>
                      <Text
                        fontFamily="mono"
                        fontSize="2xs"
                        fontWeight="bold"
                        opacity={70}
                      >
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
    </Box>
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
      <Box
        position="relative"
        overflow="hidden"
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-bg"
        shadow="2xl"
      >
        <Box overflowX="auto">
          <Box asChild borderCollapse="collapse">
            <Table>
              <Box
                asChild
                bg="bpim-bg/80"
                position="sticky"
                top={0}
                z={20}
                backdropBlur="md"
              >
                <TableHeader>
                  <Box
                    asChild
                    borderColor="bpim-border"
                    _hover={{ bg: "transparent" }}
                  >
                    <TableRow>
                      <Box
                        asChild
                        position="sticky"
                        left={0}
                        z={30}
                        cursor="pointer"
                        bg="bpim-bg"
                        px={3}
                        fontSize="2xs"
                        fontWeight="black"
                        color="bpim-muted"
                        _hover={{ color: "bpim-text" }}
                      >
                        <TableHead onClick={() => handleSort("title")}>
                          <Flex align="center">
                            {t("arenaAverage.songTitle")}{" "}
                            <SortIcon
                              k="title"
                              sortKey={sortKey}
                              sortOrder={sortOrder}
                            />
                          </Flex>
                        </TableHead>
                      </Box>

                      {A_RANKS.map((rank) => (
                        <Box
                          asChild
                          key={rank}
                          minW={21.25}
                          cursor="pointer"
                          textAlign="center"
                          px={2}
                          py={3}
                          fontSize="2xs"
                          fontWeight="black"
                          color="bpim-muted"
                          transition="colors"
                          _hover={{ color: "bpim-text" }}
                        >
                          <TableHead onClick={() => handleSort(rank)}>
                            <Flex
                              direction="col"
                              align="center"
                              justify="center"
                            >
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
                  </Box>
                </TableHeader>
              </Box>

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
        </Box>
      </Box>

      <Flex justify="center" py={4}>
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
