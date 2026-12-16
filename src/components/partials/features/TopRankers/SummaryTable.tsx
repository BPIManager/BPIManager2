"use client";

import { Fragment, useState } from "react";
import Surface from "@/components/ui/complex/layout/surface/surface";
import DisclosureChevron from "@/components/ui/complex/navigation/disclosure-chevron/disclosure-chevron";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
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
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
        <Swatch paint="track" h={2} overflow="hidden" className={className}>
          <Swatch
            paint="data"
            display="flex"
            h="full"
            overflow="hidden"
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
          </Swatch>
        </Swatch>
      </TooltipTrigger>
      {segments.length > 0 && (
        <Box asChild direction="col" align="stretch" gap={1}>
          <TooltipContent side="top">
            {segments.map((seg) => (
              <Flex as="span" key={seg.key} align="center" gap={2} numeric>
                <Swatch
                  paint="data"
                  h={2}
                  w={2}
                  shrink={0}
                  style={{ backgroundColor: seg.color }}
                />
                <Text flex={1} tone="muted">
                  {seg.name}
                </Text>
                <Text textStyle="strong" tone="default">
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
          textStyle="label"
          tone="muted"
        >
          <Swatch
            paint="data"
            h={2}
            w={2}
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
          <Box asChild w="full" textStyle="lead">
            <Table>
              <TableHeader>
                <Box asChild textStyle="body" tone="muted">
                  <TableRow>
                    <Box asChild textAlign="left" textStyle="strong">
                      <TableHead>{t("topRankers.summary.area")}</TableHead>
                    </Box>
                    <Box asChild textAlign="right" textStyle="strong">
                      <TableHead>{t("topRankers.summary.total")}</TableHead>
                    </Box>
                    <Box asChild textAlign="right" textStyle="strong">
                      <TableHead>
                        {t("topRankers.summary.bestVersion")}
                      </TableHead>
                    </Box>
                    <Box asChild w={6}>
                      <TableHead />
                    </Box>
                  </TableRow>
                </Box>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const isOpen = openAreaId === row.areaId;
                  return (
                    <Fragment key={row.areaId}>
                      <Box asChild cursor="pointer">
                        <TableRow
                          {...clickableProps(() =>
                            setOpenAreaId(isOpen ? null : row.areaId),
                          )}
                          aria-expanded={isOpen}
                        >
                          <Box asChild textStyle="strong" tone="default">
                            <TableCell>
                              {getTopRankerAreaName(row.areaId)}
                            </TableCell>
                          </Box>
                          <TableCell>
                            <Flex align="center" justify="end" gap={2} numeric>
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
                              <Text minW={12} textAlign="right" tone="default">
                                {row.total}
                                {unit}
                              </Text>
                            </Flex>
                          </TableCell>
                          <Box asChild textAlign="right" numeric tone="default">
                            <TableCell>
                              IIDX{row.bestVersion}
                              <Text ml={1} tone="muted">
                                ({row.bestCount}
                                {unit})
                              </Text>
                            </TableCell>
                          </Box>
                          <TableCell>
                            <DisclosureChevron open={isOpen} />
                          </TableCell>
                        </TableRow>
                      </Box>
                      {isOpen && (
                        <TableRow>
                          <TableCell colSpan={4}>
                            <Flex direction="col" gap={2}>
                              {TOP_RANKER_VERSIONS.map((v) => {
                                const count = row.byVersion[v] ?? 0;
                                const isCurrent =
                                  v === currentVersion &&
                                  row.areaId === currentAreaId;
                                return (
                                  <Surface
                                    key={v}
                                    {...clickableProps(() =>
                                      onSelectVersion(v, row.areaId),
                                    )}
                                    aria-current={isCurrent}
                                    variant="ghost"
                                    interactive
                                    selected={isCurrent}
                                    padding="sm"
                                    display="flex"
                                    cursor="pointer"
                                    align="center"
                                    gap={3}
                                    numeric
                                  >
                                    <Text w={8} textStyle="body" tone="muted">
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
                                      textStyle="heading"
                                      tone="default"
                                    >
                                      {count}
                                      {unit}
                                    </Text>
                                  </Surface>
                                );
                              })}
                            </Flex>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </Box>
        </Box>
      </Flex>
    </TooltipProvider>
  );
};

export default SummaryTable;
