import { useMemo, useState } from "react";
import { buildChartSeries, buildDateSteps, buildSongSteps } from "./derive";
import { RatchetChart } from "./chart";
import { ContributionList } from "./list";

import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import {
  SKILL_COLOR,
  GROUP_BY_VALUES,
  ListGranularity,
  ContributionSortOrder,
} from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory/types";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  data?: BpiHistoryItem[];
  isLoading: boolean;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
}

export const RatchetHistoryDialog = ({
  isOpen,
  onOpenChange,
  data,
  isLoading,
  groupBy,
  onGroupByChange,
}: Props) => {
  const c = useChartColors();
  const { t, tFormat } = useTranslation();
  const [granularity, setGranularity] = useState<ListGranularity>("song");
  const [sortOrder, setSortOrder] = useState<ContributionSortOrder>("date");

  const rawLabel = t("dashboard.currentBpi.ratchetHistory.raw");
  const rawTotalLabel = t("dashboard.currentBpi.ratchetHistory.rawTotal");
  const ratchetedLabel = t("dashboard.currentBpi.ratchetHistory.ratcheted");
  const rawDeltaLabel = t("dashboard.currentBpi.ratchetHistory.rawDelta");
  const skillLabel = t("dashboard.currentBpi.ratchetHistory.latentSkill");

  const GROUP_BY_OPTIONS: { value: StatsGroupBy; label: string }[] =
    GROUP_BY_VALUES.map((value) => ({
      value,
      label: t(`dashboard.bpiHistory.${value}`),
    }));

  const { chartData, ticks, startIndex, latestGap } = useMemo(
    () => buildChartSeries(data),
    [data],
  );

  const songStepsResult = useMemo(() => buildSongSteps(data), [data]);

  const dateStepsResult = useMemo(
    () => buildDateSteps(data, tFormat),
    [data, tFormat],
  );

  const {
    steps: historySteps,
    truncated: historyStepsTruncated,
    maxAbsRawDelta,
  } = granularity === "song" ? songStepsResult : dateStepsResult;

  // 日付順(既定、historySteps自体が新しい→古い順)以外は総合BPIへの影響(rawDelta)で
  // 並べ替える。影響なし(rawDelta === null、初回スコープ内プレイ等)は常に末尾に残す
  const displaySteps = useMemo(() => {
    if (sortOrder === "date") return historySteps;
    const withDelta = historySteps.filter((s) => s.rawDelta !== null);
    const withoutDelta = historySteps.filter((s) => s.rawDelta === null);
    const sorted = [...withDelta].sort((a, b) =>
      sortOrder === "impactDesc"
        ? (b.rawDelta as number) - (a.rawDelta as number)
        : (a.rawDelta as number) - (b.rawDelta as number),
    );
    return [...sorted, ...withoutDelta];
  }, [historySteps, sortOrder]);

  const formatDate = (value: string, index: number) => {
    if (groupBy === "month") {
      const [year, month] = value.split("-");
      const prevYear = ticks[index - 1]?.split("-")[0];
      return index === 0 || year !== prevYear
        ? `${year}/${parseInt(month)}`
        : `${parseInt(month)}月`;
    }
    const date = new Date(value);
    return index === 0 ||
      date.getFullYear() !== new Date(ticks[index - 1]).getFullYear()
      ? `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
      : `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={onOpenChange}
      title={t("dashboard.currentBpi.ratchetHistory.title")}
      size="xl"
      height="tall"
      gap={0}
      padded={false}
    >
      <Flex wrap="wrap" align="center" justify="between" gap={2} px={4} pt={3}>
        <SegmentedControl
          size="sm"
          label={t("dashboard.bpiHistory.day")}
          value={groupBy}
          onChange={onGroupByChange}
          options={GROUP_BY_OPTIONS}
        />

        <Flex align="center" gap={4}>
          <Flex align="center" gap={1.5}>
            <Box
              h={0.5}
              w={3}
              borderT={2}
              borderStyle="dashed"
              borderColor="bpim-warning"
              bg="transparent"
            />
            <Text fontSize="xs" fontWeight="bold" color="bpim-warning">
              {rawLabel}
            </Text>
          </Flex>
          <Flex align="center" gap={1.5}>
            <Box h={0.5} w={3} bg="bpim-primary" />
            <Text fontSize="xs" fontWeight="bold" color="bpim-primary">
              {ratchetedLabel}
            </Text>
          </Flex>
          <Flex align="center" gap={1.5}>
            <Flex h={2.5} w={3} align="end" gap={0.5}>
              <Box h="full" w={1} rounded="sm" bg="bpim-success/60" />
              <Box h={1} w={1} rounded="sm" bg="bpim-danger/60" />
            </Flex>
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              {rawDeltaLabel}
            </Text>
          </Flex>
          <Flex align="center" gap={1.5}>
            <Box
              h={0.5}
              w={3}
              borderT={2}
              borderStyle="dotted"
              style={{ borderColor: SKILL_COLOR }}
            />
            <Text
              fontSize="xs"
              fontWeight="bold"
              style={{ color: SKILL_COLOR }}
            >
              {skillLabel}
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Box px={4} pt={3}>
        {latestGap != null && latestGap < 0 ? (
          <Flex
            align="center"
            justify="between"
            rounded="lg"
            border
            borderColor="bpim-danger/30"
            bg="bpim-danger/5"
            px={3}
            py={2}
          >
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("dashboard.currentBpi.ratchetHistory.currentGap")}
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              color="bpim-danger"
            >
              {latestGap.toFixed(2)}
            </Text>
          </Flex>
        ) : (
          latestGap != null && (
            <Flex
              align="center"
              justify="center"
              rounded="lg"
              border
              borderStyle="dashed"
              borderColor="bpim-border/50"
              px={3}
              py={2}
            >
              <Text fontSize="2xs" fontWeight="bold" color="bpim-muted/70">
                {t("dashboard.currentBpi.ratchetHistory.noGap")}
              </Text>
            </Flex>
          )
        )}
      </Box>

      <div>
        <RatchetChart
          isLoading={isLoading}
          chartData={chartData}
          ticks={ticks}
          startIndex={startIndex}
          formatDate={formatDate}
          rawLabel={rawLabel}
          ratchetedLabel={ratchetedLabel}
          rawDeltaLabel={rawDeltaLabel}
          skillLabel={skillLabel}
          c={c}
          t={t}
        />
        <ContributionList
          displaySteps={displaySteps}
          granularity={granularity}
          sortOrder={sortOrder}
          historyStepsTruncated={historyStepsTruncated}
          maxAbsRawDelta={maxAbsRawDelta}
          isLoading={isLoading}
          ratchetedLabel={ratchetedLabel}
          rawTotalLabel={rawTotalLabel}
          skillLabel={skillLabel}
          setGranularity={setGranularity}
          setSortOrder={setSortOrder}
          t={t}
          tFormat={tFormat}
        />
      </div>
    </ResponsiveSheet>
  );
};

export default RatchetHistoryDialog;
