import { useMemo, useState } from "react";
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
} from "recharts";
import type { StatsGroupBy, BpiBoxStatsItem } from "@/types/stats/bpiBoxStats";
import BpiBoxStatsSkeleton from "./skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiBoxHelpContent from "./HelpContent";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface ExtendedBpiBoxStatsItem extends BpiBoxStatsItem {
  efficiency?: number;
}

interface ChartDataPoint extends ExtendedBpiBoxStatsItem {
  totalBpiBandBase: number;
  totalBpiBandHeight: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: { payload: ChartDataPoint }[];
  label?: string;
}

const Row = ({
  label,
  value,
  color,
  bold,
}: {
  label: string;
  value: number;
  color: string;
  bold?: boolean;
}) => (
  <Flex align="center" justify="between" gap={4}>
    <Text fontSize="2xs" className={color}>
      {label}
    </Text>
    <Text
      fontFamily="mono"
      fontSize="xs"
      fontWeight={bold ? "bold" : undefined}
      className={color}
    >
      {typeof value === "number" ? value.toFixed(2) : "0.00"}
    </Text>
  </Flex>
);

const BpiBoxTooltip = ({ active, payload, label }: TooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDataPoint;

  return (
    <Box
      minW={45}
      rounded="md"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      p={3}
      shadow="xl"
    >
      <Text as="p" mb={2} fontSize="2xs" fontWeight="bold" color="bpim-muted">
        {label}
      </Text>
      <Flex direction="col" gap={1}>
        <Row
          label={t("dashboard.bpiBoxStats.upper")}
          value={d.max}
          color="text-bpim-danger"
        />
        <Row
          label={t("dashboard.bpiBoxStats.top25")}
          value={d.totalBpiTop25}
          color="text-bpim-warning"
        />
        <Row
          label={t("dashboard.bpiBoxStats.periodBpi")}
          value={d.totalBpi}
          color="text-bpim-primary"
          bold
        />
        <Row
          label={t("dashboard.bpiBoxStats.top75")}
          value={d.totalBpiTop75}
          color="text-bpim-warning"
        />
        <Row
          label={t("dashboard.bpiBoxStats.lower")}
          value={d.min}
          color="text-bpim-success"
        />
        <Box my={1} h="px" w="full" bg="bpim-overlay/60" />
        <Flex align="center" justify="between" gap={4}>
          <Text fontSize="2xs" color="bpim-warning" fontWeight="bold">
            {t("dashboard.bpiBoxStats.efficiency")}
          </Text>
          <Text
            fontFamily="mono"
            fontSize="xs"
            color="bpim-warning"
            fontWeight="bold"
          >
            {d.efficiency?.toFixed(1)}%
          </Text>
        </Flex>
        <Text as="p" textAlign="right" fontSize="2xs" color="bpim-muted">
          {t("dashboard.bpiBoxStats.count")}: {d.count}
          {t("dashboard.songUnit")}
        </Text>
      </Flex>
    </Box>
  );
};

const BpiBoxStatsChart = ({
  data,
  isLoading,
  groupBy,
  onGroupByChange,
}: {
  data?: ExtendedBpiBoxStatsItem[];
  isLoading: boolean;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
}) => {
  const c = useChartColors();
  const { t } = useTranslation();
  const [visible, setVisible] = useState({
    median: true,
    band: true,
    minMax: false,
  });
  const [efficiencyOverride, setEfficiencyOverride] = useState<boolean | null>(
    null,
  );

  const TITLE_MAP: Record<StatsGroupBy, string> = {
    day: t("dashboard.bpiBoxStats.titleDay"),
    week: t("dashboard.bpiBoxStats.titleWeek"),
    month: t("dashboard.bpiBoxStats.titleMonth"),
  };

  const hasAnyEfficiency = useMemo(
    () => (data ? data.some((d) => (d.efficiency ?? 0) > 0) : false),
    [data],
  );
  const efficiencyVisible = efficiencyOverride ?? hasAnyEfficiency;

  const { chartData, ticks, startIndex } = useMemo(() => {
    if (!data || data.length === 0)
      return { chartData: [], ticks: [], startIndex: 0 };

    const processed: ChartDataPoint[] = data.map((d) => ({
      ...d,
      totalBpiBandBase: d.totalBpiTop75,
      totalBpiBandHeight: d.totalBpiTop25 - d.totalBpiTop75,
    }));

    const interval = Math.max(1, Math.floor(processed.length / 10));
    const calculatedTicks = processed
      .filter((_, i) => i % interval === 0 || i === processed.length - 1)
      .map((d) => d.date);

    const windowSize = groupBy === "day" ? 30 : groupBy === "week" ? 26 : 12;

    return {
      chartData: processed,
      ticks: calculatedTicks,
      startIndex: Math.max(0, processed.length - windowSize),
    };
  }, [data, groupBy]);

  if (isLoading) return <BpiBoxStatsSkeleton />;
  if (!data || chartData.length === 0) return null;

  return (
    <Flex asChild h={105} direction="col">
      <DashCard>
        <Box asChild mb={4} align="start">
          <CardHeader
            title={TITLE_MAP[groupBy]}
            help={<BpiBoxHelpContent />}
            actions={
              <Flex direction="col" align="end" gap={2}>
                <SegmentedControl
                  size="sm"
                  label={TITLE_MAP[groupBy]}
                  value={groupBy}
                  onChange={onGroupByChange}
                  options={[
                    { value: "day", label: t("dashboard.bpiHistory.day") },
                    { value: "week", label: t("dashboard.bpiHistory.week") },
                    { value: "month", label: t("dashboard.bpiHistory.month") },
                  ]}
                />

                <Flex
                  wrap="wrap"
                  align="center"
                  justify="end"
                  gapX={3}
                  gapY={1.5}
                  fontSize="2xs"
                  color="bpim-muted"
                >
                  <Flex
                    as="button"
                    onClick={() => setEfficiencyOverride(!efficiencyVisible)}
                    align="center"
                    gap={1}
                    transition="opacity"
                    opacity={efficiencyVisible ? 100 : 40}
                  >
                    <Text
                      display="inline-block"
                      h="px"
                      w={3}
                      borderT
                      borderStyle="dashed"
                      borderColor="bpim-warning"
                    />{" "}
                    {t("dashboard.bpiBoxStats.efficiencyPct")}
                  </Flex>
                  <Flex
                    as="button"
                    onClick={() =>
                      setVisible((v) => ({ ...v, median: !v.median }))
                    }
                    align="center"
                    gap={1}
                    transition="opacity"
                    opacity={visible.median ? 100 : 40}
                  >
                    <Text
                      display="inline-block"
                      h={2}
                      w={2}
                      rounded="full"
                      bg="bpim-primary"
                    />{" "}
                    {t("dashboard.bpiBoxStats.periodBpi")}
                  </Flex>
                  <Flex
                    as="button"
                    onClick={() => setVisible((v) => ({ ...v, band: !v.band }))}
                    align="center"
                    gap={1}
                    transition="opacity"
                    opacity={visible.band ? 100 : 40}
                  >
                    <Text
                      display="inline-block"
                      h={2}
                      w={3}
                      rounded="sm"
                      bg="bpim-primary"
                      opacity={20}
                    />{" "}
                    {t("dashboard.bpiBoxStats.band2575")}
                  </Flex>
                  <Flex
                    as="button"
                    onClick={() =>
                      setVisible((v) => ({ ...v, minMax: !v.minMax }))
                    }
                    align="center"
                    gap={1}
                    transition="opacity"
                    opacity={visible.minMax ? 100 : 40}
                  >
                    <Text
                      display="inline-block"
                      h="px"
                      w={3}
                      borderT
                      borderStyle="dashed"
                      borderColor="bpim-muted"
                    />{" "}
                    {t("dashboard.bpiBoxStats.minMax")}
                  </Flex>
                </Flex>
              </Flex>
            }
          />
        </Box>

        <Box flex={1} w="full" minH={0}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: -10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={c.grid}
                vertical={false}
              />
              <XAxis
                dataKey="date"
                ticks={ticks}
                tickFormatter={(v) => v.split("-").slice(1).join("/")}
                stroke={c.muted}
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                yAxisId="left"
                domain={["auto", "auto"]}
                stroke={c.muted}
                fontSize={10}
                tickFormatter={(v) => v.toFixed(0)}
                axisLine={false}
                tickLine={false}
                width={35}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                stroke={c.warning}
                fontSize={9}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
                hide={!efficiencyVisible}
                width={40}
              />

              <Tooltip
                content={<BpiBoxTooltip />}
                cursor={{ stroke: c.grid }}
              />

              {efficiencyVisible && (
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="efficiency"
                  stroke={c.warning}
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={{ r: 2, fill: c.warning }}
                  connectNulls
                  animationDuration={1000}
                />
              )}

              {visible.band && (
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="totalBpiBandBase"
                  fill="transparent"
                  stroke="none"
                  stackId="band"
                  connectNulls
                  isAnimationActive={false}
                />
              )}
              {visible.band && (
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="totalBpiBandHeight"
                  fill={c.primary}
                  fillOpacity={0.15}
                  stroke="none"
                  stackId="band"
                  connectNulls
                />
              )}

              {visible.minMax && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="max"
                  stroke={c.muted}
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                  dot={false}
                  connectNulls
                />
              )}
              {visible.minMax && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="min"
                  stroke={c.muted}
                  strokeWidth={1.5}
                  strokeDasharray="5 5"
                  dot={false}
                  connectNulls
                />
              )}

              {visible.median && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="totalBpi"
                  stroke={c.primary}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                />
              )}

              <Brush
                dataKey="date"
                height={20}
                stroke={c.grid}
                fill={c.surface}
                startIndex={startIndex}
                tickFormatter={() => ""}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      </DashCard>
    </Flex>
  );
};

export default BpiBoxStatsChart;
