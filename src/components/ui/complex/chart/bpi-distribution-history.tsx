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
import { useChartColors } from "@/hooks/common/useChartColors";
import type { ReactNode } from "react";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

interface ExtendedBpiBoxStatsItem extends BpiBoxStatsItem {
  efficiency?: number;
}

interface ChartDataPoint extends ExtendedBpiBoxStatsItem {
  totalBpiBandBase: number;
  totalBpiBandHeight: number;
}

interface HistoryLabels extends Record<
  StatsGroupBy,
  { title: string; label: string }
> {
  upper: string;
  top25: string;
  periodBpi: string;
  top75: string;
  lower: string;
  efficiency: string;
  count: string;
  efficiencyPct: string;
  band2575: string;
  minMax: string;
  songUnit: string;
}

interface TooltipProps {
  labels: HistoryLabels;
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
  <Inline gap="xl" align="center" justify="between">
    <Text variant="inherit" as="span" className={`text-[10px] ${color}`}>
      {label}
    </Text>
    <Text
      variant="inherit"
      as="span"
      className={`font-mono text-xs ${color} ${bold ? "font-bold" : ""}`}
    >
      {typeof value === "number" ? value.toFixed(2) : "0.00"}
    </Text>
  </Inline>
);

const BpiBoxTooltip = ({ active, payload, label, labels }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDataPoint;

  return (
    <div className="min-w-45 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Text
        variant="muted-strong-small"
        as="p"
        marginBottom="md"
      >
        {label}
      </Text>
      <Stack gap="xs">
        <Row label={labels.upper} value={d.max} color="text-bpim-danger" />
        <Row
          label={labels.top25}
          value={d.totalBpiTop25}
          color="text-bpim-warning"
        />
        <Row
          label={labels.periodBpi}
          value={d.totalBpi}
          color="text-bpim-primary"
          bold
        />
        <Row
          label={labels.top75}
          value={d.totalBpiTop75}
          color="text-bpim-warning"
        />
        <Row label={labels.lower} value={d.min} color="text-bpim-success" />
        <div className="my-1 h-px w-full bg-bpim-overlay/60" />
        <Inline gap="xl" align="center" justify="between">
          <Text variant="strong-small" color="warning">
            {labels.efficiency}
          </Text>
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="warning"
            family="mono"
          >
            {d.efficiency == null ? "—" : `${d.efficiency.toFixed(1)}%`}
          </Text>
        </Inline>
        <Text as="p" variant="caption" align="right">
          {labels.count}: {d.count}
          {labels.songUnit}
        </Text>
      </Stack>
    </div>
  );
};

const BpiDistributionHistory = ({
  data,
  labels,
  help,
  groupBy,
  onGroupByChange,
}: {
  data: readonly ExtendedBpiBoxStatsItem[];
  labels: HistoryLabels;
  help?: ReactNode;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
}) => {
  const c = useChartColors();
  const [visible, setVisible] = useState({
    median: true,
    band: true,
    minMax: false,
  });
  const [efficiencyOverride, setEfficiencyOverride] = useState<boolean | null>(
    null,
  );

  const hasAnyEfficiency = useMemo(
    () => data.some((d) => d.efficiency !== undefined),
    [data],
  );
  const efficiencyVisible = efficiencyOverride ?? hasAnyEfficiency;

  const { chartData, ticks, startIndex } = useMemo(() => {
    if (data.length === 0) return { chartData: [], ticks: [], startIndex: 0 };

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

  if (chartData.length === 0) return null;

  return (
    <figure className="min-w-0">
      <Inline
        gapX="xl"
        gapY="lg"
        wrap
        align="start"
        justify="between"
        marginBottom="xl"
      >
        <Inline gap="md" align="center" minWidth="0">
          <Text as="h3" variant="section-eyebrow">
            {labels[groupBy].title}
          </Text>
          {help}
        </Inline>

        <Stack marginLeft="auto" gap="md" align="end">
          <Inline
            overflow="hidden"
            radius="base"
            gap="none"
            align="stretch"
            border="default"
            surface="base"
          >
            {(["day", "week", "month"] as const).map((v) => (
              <Button
                variant="unstyled"
                radius="control"
                key={v}
                type="button"
                aria-pressed={groupBy === v}
                onClick={() => onGroupByChange(v)}
                paddingX={"md"}
                paddingY={"micro"}
                textSize={"10px"}
                transition={"colors"}
                background={groupBy === v ? "primary" : undefined}
                foreground={
                  !(groupBy === v)
                    ? "muted"
                    : groupBy === v
                      ? "surface"
                      : undefined
                }
                hoverBackground={!(groupBy === v) ? "overlay-base" : undefined}
              >
                {labels[v].label}
              </Button>
            ))}
          </Inline>

          <Inline asChild wrap align="center" justify="end" gapX="lg" gapY="sm">
            <Text as="div" variant="caption">
              <Button
                variant="unstyled"
                type="button"
                aria-pressed={efficiencyVisible}
                onClick={() => setEfficiencyOverride(!efficiencyVisible)}
                display={"flex"}
                align={"center"}
                gap={"xs"}
                transition={"opacity"}
                opacity={
                  !efficiencyVisible ? 40 : efficiencyVisible ? 100 : undefined
                }
              >
                <Text
                  variant="inherit"
                  as="span"
                  className="inline-block h-px w-3 border-t border-dashed border-bpim-warning"
                />{" "}
                {labels.efficiencyPct}
              </Button>
              <Button
                variant="unstyled"
                type="button"
                aria-pressed={visible.median}
                onClick={() => setVisible((v) => ({ ...v, median: !v.median }))}
                display={"flex"}
                align={"center"}
                gap={"xs"}
                transition={"opacity"}
                opacity={
                  !visible.median ? 40 : visible.median ? 100 : undefined
                }
              >
                <Text
                  variant="inherit"
                  as="span"
                  className="inline-block h-2 w-2 rounded-full bg-bpim-primary"
                />{" "}
                {labels.periodBpi}
              </Button>
              <Button
                variant="unstyled"
                type="button"
                aria-pressed={visible.band}
                onClick={() => setVisible((v) => ({ ...v, band: !v.band }))}
                display={"flex"}
                align={"center"}
                gap={"xs"}
                transition={"opacity"}
                opacity={!visible.band ? 40 : visible.band ? 100 : undefined}
              >
                <Text
                  variant="inherit"
                  as="span"
                  className="inline-block h-2 w-3 rounded-sm bg-bpim-primary opacity-20"
                />{" "}
                {labels.band2575}
              </Button>
              <Button
                variant="unstyled"
                type="button"
                aria-pressed={visible.minMax}
                onClick={() => setVisible((v) => ({ ...v, minMax: !v.minMax }))}
                display={"flex"}
                align={"center"}
                gap={"xs"}
                transition={"opacity"}
                opacity={
                  !visible.minMax ? 40 : visible.minMax ? 100 : undefined
                }
              >
                <Text
                  variant="inherit"
                  as="span"
                  className="inline-block h-px w-3 border-t border-dashed border-bpim-muted"
                />{" "}
                {labels.minMax}
              </Button>
            </Text>
          </Inline>
        </Stack>
      </Inline>

      <div className="h-80 w-full overflow-clip">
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
              content={<BpiBoxTooltip labels={labels} />}
              cursor={{ stroke: c.grid }}
              isAnimationActive={false}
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
      </div>
    </figure>
  );
};

export default BpiDistributionHistory;
