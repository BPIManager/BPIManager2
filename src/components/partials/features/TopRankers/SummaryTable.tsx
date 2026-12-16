"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  TOP_RANKER_VERSIONS,
  getTopRankerAreaName,
} from "@/constants/iidx/topRankerAreas";
import { Tabs } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import { clickableProps } from "@/utils/common/clickableProps";
import { useTranslation } from "@/hooks/common/useTranslation";
import { toSegments, type BreakdownMode } from "./breakdown";
import type { AreaSummaryRow, CountBreakdown } from "./summary";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SummaryTableProps {
  rows: AreaSummaryRow[];
  /** 下の一覧で選択中のバージョン・エリア */
  currentVersion: string;
  currentAreaId: number | null;
  onSelectVersion: (version: string, areaId: number) => void;
}

/** 内訳を色付きセグメントで積み上げたバー。全体の長さは`ratio`(0〜1)で決まり、ホバーで内訳を一覧表示する */
const BreakdownBar = ({
  breakdown,
  mode,
  ratio,
  unit,
  className,
}: {
  breakdown: CountBreakdown;
  mode: BreakdownMode;
  ratio: number;
  unit: string;
  className?: string;
}) => {
  const segments = toSegments(breakdown, mode);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Box
          h={2}
          overflow="hidden"
          rounded="full"
          bg="bpim-overlay"
          className={className}
        >
          <Flex
            h="full"
            overflow="hidden"
            rounded="full"
            style={{ width: `${ratio * 100}%` }}
          >
            {segments.map((seg) => (
              <Box
                key={seg.key}
                h="full"
                style={{
                  flexGrow: seg.count,
                  flexBasis: 0,
                  backgroundColor: seg.color,
                }}
              />
            ))}
          </Flex>
        </Box>
      </TooltipTrigger>
      {segments.length > 0 && (
        <Box asChild direction="col" align="stretch" gap={1}>
          <TooltipContent side="top">
            {segments.map((seg) => (
              <Flex
                as="span"
                key={seg.key}
                align="center"
                gap={2}
                fontFamily="mono"
              >
                <Text
                  h={2}
                  w={2}
                  shrink={0}
                  rounded="full"
                  style={{ backgroundColor: seg.color }}
                />
                <Text flex={1} color="bpim-muted">
                  {seg.name}
                </Text>
                <Text fontWeight="bold" color="bpim-text">
                  {seg.count}
                  {unit}
                </Text>
              </Flex>
            ))}
          </TooltipContent>
        </Box>
      )}
    </Tooltip>
  );
};

const Legend = ({
  rows,
  mode,
}: {
  rows: AreaSummaryRow[];
  mode: BreakdownMode;
}) => {
  const present = new Set(
    rows.flatMap((r) => toSegments(r.breakdown, mode).map((seg) => seg.key)),
  );
  const items = toSegments(rows[0].breakdown, mode, true).filter((seg) =>
    present.has(seg.key),
  );
  return (
    <Flex wrap="wrap" align="center" gapX={3} gapY={1}>
      {items.map((seg) => (
        <Flex
          as="span"
          key={seg.key}
          align="center"
          gap={1}
          fontSize="2xs"
          fontWeight="bold"
          color="bpim-muted"
        >
          <Text
            h={2}
            w={2}
            rounded="full"
            style={{ backgroundColor: seg.color }}
          />
          {seg.label}
        </Flex>
      ))}
    </Flex>
  );
};

const SummaryTable = ({
  rows,
  currentVersion,
  currentAreaId,
  onSelectVersion,
}: SummaryTableProps) => {
  const { t } = useTranslation();
  const [openAreaId, setOpenAreaId] = useState<number | null>(null);
  const [mode, setMode] = useState<BreakdownMode>("level");
  const unit = t("topRankers.summary.unit");
  const max = rows[0]?.total ?? 1;

  if (rows.length === 0) {
    return <EmptyState size="compact" title={t("topRankers.summary.empty")} />;
  }

  return (
    <TooltipProvider>
      <Flex direction="col" gap={3}>
        <Flex wrap="wrap" align="center" justify="between" gap={3}>
          <Legend rows={rows} mode={mode} />
          <Box asChild w={40}>
            <Tabs
              value={mode}
              onValueChange={(v) => setMode(v as BreakdownMode)}
            >
              <AppTabsGroup
                visual="flat"
                tabs={[
                  { value: "level", label: t("topRankers.breakdown.level") },
                  {
                    value: "difficulty",
                    label: t("topRankers.breakdown.difficulty"),
                  },
                ]}
              />
            </Tabs>
          </Box>
        </Flex>

        <Box overflowX="clip">
          <Box asChild w="full" fontSize="sm">
            <table>
              <thead>
                <Box
                  asChild
                  borderB
                  borderColor="bpim-border"
                  fontSize="xs"
                  color="bpim-muted"
                >
                  <tr>
                    <Box
                      asChild
                      py={2}
                      pr={3}
                      textAlign="left"
                      fontWeight="bold"
                    >
                      <th>{t("topRankers.summary.area")}</th>
                    </Box>
                    <Box
                      asChild
                      py={2}
                      pr={3}
                      textAlign="right"
                      fontWeight="bold"
                    >
                      <th>{t("topRankers.summary.total")}</th>
                    </Box>
                    <Box asChild py={2} textAlign="right" fontWeight="bold">
                      <th>{t("topRankers.summary.bestVersion")}</th>
                    </Box>
                    <Box asChild w={6}>
                      <th />
                    </Box>
                  </tr>
                </Box>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const isOpen = openAreaId === row.areaId;
                  return (
                    <Fragment key={row.areaId}>
                      <Box
                        asChild
                        cursor="pointer"
                        borderB
                        borderColor="bpim-border/50"
                        transition="colors"
                        duration={200}
                        _hover={{ bg: "bpim-overlay" }}
                      >
                        <tr
                          {...clickableProps(() =>
                            setOpenAreaId(isOpen ? null : row.areaId),
                          )}
                          aria-expanded={isOpen}
                        >
                          <Box
                            asChild
                            py={2}
                            pr={3}
                            fontWeight="bold"
                            color="bpim-text"
                          >
                            <td>{getTopRankerAreaName(row.areaId)}</td>
                          </Box>
                          <Box asChild py={2} pr={3}>
                            <td>
                              <Flex
                                align="center"
                                justify="end"
                                gap={2}
                                fontFamily="mono"
                              >
                                <Box
                                  asChild
                                  display={{ base: "hidden", sm: "block" }}
                                  w={24}
                                >
                                  <BreakdownBar
                                    breakdown={row.breakdown}
                                    mode={mode}
                                    ratio={row.total / max}
                                    unit={unit}
                                  />
                                </Box>
                                <Text
                                  minW={12}
                                  textAlign="right"
                                  color="bpim-text"
                                >
                                  {row.total}
                                  {unit}
                                </Text>
                              </Flex>
                            </td>
                          </Box>
                          <Box
                            asChild
                            py={2}
                            textAlign="right"
                            fontFamily="mono"
                            color="bpim-text"
                          >
                            <td>
                              IIDX{row.bestVersion}
                              <Text ml={1} color="bpim-muted">
                                ({row.bestCount}
                                {unit})
                              </Text>
                            </td>
                          </Box>
                          <Box asChild py={2} pl={2}>
                            <td>
                              <Box
                                as={ChevronDown}
                                h={4}
                                w={4}
                                color="bpim-muted"
                                transition="transform"
                                duration={200}
                                rotate={isOpen ? 180 : undefined}
                              />
                            </td>
                          </Box>
                        </tr>
                      </Box>
                      {isOpen && (
                        <Box
                          asChild
                          borderB
                          borderColor="bpim-border/50"
                          bg="bpim-surface"
                        >
                          <tr>
                            <Box asChild p={3}>
                              <td colSpan={4}>
                                <Flex direction="col" gap={2}>
                                  {TOP_RANKER_VERSIONS.map((v) => {
                                    const count = row.byVersion[v] ?? 0;
                                    const isCurrent =
                                      v === currentVersion &&
                                      row.areaId === currentAreaId;
                                    return (
                                      <Flex
                                        key={v}
                                        {...clickableProps(() =>
                                          onSelectVersion(v, row.areaId),
                                        )}
                                        aria-current={isCurrent}
                                        cursor="pointer"
                                        align="center"
                                        gap={3}
                                        rounded="lg"
                                        border
                                        borderColor={
                                          isCurrent
                                            ? "bpim-primary"
                                            : "transparent"
                                        }
                                        px={2}
                                        py={1.5}
                                        fontFamily="mono"
                                        transition="colors"
                                        duration={200}
                                        bg={
                                          isCurrent ? "bpim-bg/40" : undefined
                                        }
                                        _hover={{ bg: "bpim-overlay" }}
                                      >
                                        <Text
                                          w={8}
                                          fontSize="xs"
                                          color="bpim-muted"
                                        >
                                          v{v}
                                        </Text>
                                        <Box asChild flex={1}>
                                          <BreakdownBar
                                            breakdown={
                                              row.breakdownByVersion[v] ?? {
                                                byLevel: {},
                                                byDifficulty: {},
                                              }
                                            }
                                            mode={mode}
                                            ratio={count / row.bestCount}
                                            unit={unit}
                                          />
                                        </Box>
                                        <Text
                                          minW={12}
                                          textAlign="right"
                                          fontSize="sm"
                                          fontWeight="bold"
                                          color="bpim-text"
                                        >
                                          {count}
                                          {unit}
                                        </Text>
                                      </Flex>
                                    );
                                  })}
                                </Flex>
                              </td>
                            </Box>
                          </tr>
                        </Box>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </Box>
        </Box>
      </Flex>
    </TooltipProvider>
  );
};

export default SummaryTable;
