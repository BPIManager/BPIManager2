import WhenVisible from "@/components/ui/complex/media/when-visible/when-visible";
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
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiBoxHelpContent from "./HelpContent";
import LegendMark from "@/components/ui/complex/data/legend-mark/legend-mark";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
    <Text textStyle="caption" className={color}>
      {label}
    </Text>
    <Text numeric textStyle={bold ? "bodyStrong" : "body"} className={color}>
      {typeof value === "number" ? value.toFixed(2) : "0.00"}
    </Text>
  </Flex>
);

const BpiBoxTooltip = ({ active, payload, label }: TooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDataPoint;

  return (
    <Surface
      display="flex"
      variant="floating"
      padding="md"
      direction="col"
      gap={2}
      minW={45}
    >
      <Text as="p" textStyle="label" tone="muted">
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
        <Swatch paint="track" shape="square" h="px" w="full" />
        <Flex align="center" justify="between" gap={4}>
          <Text textStyle="label" tone="warning">
            {t("dashboard.bpiBoxStats.efficiency")}
          </Text>
          <Text textStyle="bodyStrong" numeric tone="warning">
            {d.efficiency?.toFixed(1)}%
          </Text>
        </Flex>
        <Text as="p" textAlign="right" textStyle="caption" tone="muted">
          {t("dashboard.bpiBoxStats.count")}: {d.count}
          {t("dashboard.songUnit")}
        </Text>
      </Flex>
    </Surface>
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
  const { t, tFormat } = useTranslation();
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

  // 下のつまみで選んだ範囲。データが変わったら既定の範囲に戻す
  const [picked, setPicked] = useState<{
    data: typeof chartData;
    start: number;
    end: number;
  } | null>(null);

  if (isLoading) return <BpiBoxStatsSkeleton />;
  if (!data || chartData.length === 0) return null;
  const range =
    picked?.data === chartData
      ? picked
      : { start: startIndex, end: chartData.length - 1 };
  const first = chartData[range.start];
  const last = chartData[range.end];
  const growthOf = (key: "totalBpi" | "totalBpiTop25" | "totalBpiTop75") => {
    const diff = last[key] - first[key];
    return `${diff > 0 ? "+" : ""}${diff.toFixed(2)}`;
  };

  return (
    <Flex asChild h={{ base: 90, lg: 110 }} direction="col">
      <DashCard hue="growth" gap={3}>
        <CardLead
          title={TITLE_MAP[groupBy]}
          figure={{
            value: growthOf("totalBpi"),
            label: t("dashboard.figure.growth"),
            sub: tFormat("dashboard.figure.since", { date: first.date }),
            aside: [
              {
                label: t("dashboard.bpiBoxStats.top25"),
                value: growthOf("totalBpiTop25"),
              },
              {
                label: t("dashboard.bpiBoxStats.top75"),
                value: growthOf("totalBpiTop75"),
              },
            ],
          }}
          help={<BpiBoxHelpContent />}
          actions={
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
          }
        />
        <Flex
          wrap="wrap"
          align="center"
          justify="center"
          gapX={3}
          gapY={1.5}
          textStyle="caption"
          tone="muted"
        >
          <Flex
            as="button"
            onClick={() => setEfficiencyOverride(!efficiencyVisible)}
            align="center"
            gap={1}
            dim={efficiencyVisible ? undefined : "strong"}
          >
            <LegendMark kind="dash" tone="warning" />{" "}
            {t("dashboard.bpiBoxStats.efficiencyPct")}
          </Flex>
          <Flex
            as="button"
            onClick={() => setVisible((v) => ({ ...v, median: !v.median }))}
            align="center"
            gap={1}
            dim={visible.median ? undefined : "strong"}
          >
            <LegendMark kind="dot" /> {t("dashboard.bpiBoxStats.periodBpi")}
          </Flex>
          <Flex
            as="button"
            onClick={() => setVisible((v) => ({ ...v, band: !v.band }))}
            align="center"
            gap={1}
            dim={visible.band ? undefined : "strong"}
          >
            <LegendMark kind="band" /> {t("dashboard.bpiBoxStats.band2575")}
          </Flex>
          <Flex
            as="button"
            onClick={() => setVisible((v) => ({ ...v, minMax: !v.minMax }))}
            align="center"
            gap={1}
            dim={visible.minMax ? undefined : "strong"}
          >
            <LegendMark kind="dash" tone="muted" />{" "}
            {t("dashboard.bpiBoxStats.minMax")}
          </Flex>
        </Flex>

        <Box flex={1} w="full" minH={0}>
          <WhenVisible>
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
                    fillOpacity={0.28}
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
                    strokeWidth={3}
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
                  onChange={({ startIndex: start, endIndex: end }) =>
                    setPicked({
                      data: chartData,
                      start: start ?? startIndex,
                      end: end ?? chartData.length - 1,
                    })
                  }
                />
              </ComposedChart>
            </ResponsiveContainer>
          </WhenVisible>
        </Box>
      </DashCard>
    </Flex>
  );
};

export default BpiBoxStatsChart;
