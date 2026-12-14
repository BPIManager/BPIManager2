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

interface ExtendedBpiBoxStatsItem extends BpiBoxStatsItem {
  efficiency?: number;
}

interface ChartDataPoint extends ExtendedBpiBoxStatsItem {
  totalBpiBandBase: number;
  totalBpiBandHeight: number;
}

interface HistoryLabels extends Record<StatsGroupBy, { title: string; label: string }> {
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
  <div className="flex items-center justify-between gap-4">
    <span className={`text-[10px] ${color}`}>{label}</span>
    <span className={`font-mono text-xs ${color} ${bold ? "font-bold" : ""}`}>
      {typeof value === "number" ? value.toFixed(2) : "0.00"}
    </span>
  </div>
);

const BpiBoxTooltip = ({ active, payload, label, labels }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDataPoint;

  return (
    <div className="min-w-45 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <p className="mb-2 text-[10px] font-bold text-bpim-muted">{label}</p>
      <div className="flex flex-col gap-1">
        <Row
          label={labels.upper}
          value={d.max}
          color="text-bpim-danger"
        />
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
        <Row
          label={labels.lower}
          value={d.min}
          color="text-bpim-success"
        />
        <div className="my-1 h-px w-full bg-bpim-overlay/60" />
        <div className="flex items-center justify-between gap-4">
          <span className="text-[10px] text-bpim-warning font-bold">
            {labels.efficiency}
          </span>
          <span className="font-mono text-xs text-bpim-warning font-bold">
            {d.efficiency == null ? "—" : `${d.efficiency.toFixed(1)}%`}
          </span>
        </div>
        <p className="text-right text-[10px] text-bpim-muted">
          {labels.count}: {d.count}
          {labels.songUnit}
        </p>
      </div>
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
  const [efficiencyOverride, setEfficiencyOverride] = useState<
    boolean | null
  >(null);

  const hasAnyEfficiency = useMemo(
    () => data.some((d) => d.efficiency !== undefined),
    [data],
  );
  const efficiencyVisible = efficiencyOverride ?? hasAnyEfficiency;

  const { chartData, ticks, startIndex } = useMemo(() => {
    if (data.length === 0)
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

  if (chartData.length === 0) return null;

  return (
    <figure className="min-w-0">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-bold uppercase text-bpim-muted">
            {labels[groupBy].title}
          </h3>
          {help}
        </div>

        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex overflow-hidden rounded border border-bpim-border bg-bpim-surface">
            {(["day", "week", "month"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={groupBy === v}
                onClick={() => onGroupByChange(v)}
                className={`px-2 py-0.5 text-[10px] transition-colors ${
                  groupBy === v
                    ? "bg-bpim-primary text-bpim-surface"
                    : "text-bpim-muted hover:bg-bpim-overlay"
                }`}
              >
                {labels[v].label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 text-[10px] text-bpim-muted">
            <button
              type="button"
              aria-pressed={efficiencyVisible}
              onClick={() => setEfficiencyOverride(!efficiencyVisible)}
              className={`flex items-center gap-1 transition-opacity ${efficiencyVisible ? "opacity-100" : "opacity-40"}`}
            >
              <span className="inline-block h-px w-3 border-t border-dashed border-bpim-warning" />{" "}
              {labels.efficiencyPct}
            </button>
            <button
              type="button"
              aria-pressed={visible.median}
              onClick={() => setVisible((v) => ({ ...v, median: !v.median }))}
              className={`flex items-center gap-1 transition-opacity ${visible.median ? "opacity-100" : "opacity-40"}`}
            >
              <span className="inline-block h-2 w-2 rounded-full bg-bpim-primary" />{" "}
              {labels.periodBpi}
            </button>
            <button
              type="button"
              aria-pressed={visible.band}
              onClick={() => setVisible((v) => ({ ...v, band: !v.band }))}
              className={`flex items-center gap-1 transition-opacity ${visible.band ? "opacity-100" : "opacity-40"}`}
            >
              <span className="inline-block h-2 w-3 rounded-sm bg-bpim-primary opacity-20" />{" "}
              {labels.band2575}
            </button>
            <button
              type="button"
              aria-pressed={visible.minMax}
              onClick={() => setVisible((v) => ({ ...v, minMax: !v.minMax }))}
              className={`flex items-center gap-1 transition-opacity ${visible.minMax ? "opacity-100" : "opacity-40"}`}
            >
              <span className="inline-block h-px w-3 border-t border-dashed border-bpim-muted" />{" "}
              {labels.minMax}
            </button>
          </div>
        </div>
      </div>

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

            <Tooltip content={<BpiBoxTooltip labels={labels} />} cursor={{ stroke: c.grid }} isAnimationActive={false} />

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
