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
import BpiBoxStatsSkeleton from "@/components/partials/common/DashBoard/BpiBoxStats/skeleton";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import HelpTooltip from "@/components/ui/help-tooltip";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiBoxHelpContent from "@/components/partials/common/DashBoard/BpiBoxStats/HelpContent";
import Text from "@/components/ui/complex/typography/text";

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
  <div className="flex items-center justify-between gap-4">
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
  </div>
);

const BpiBoxTooltip = ({ active, payload, label }: TooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as ChartDataPoint;

  return (
    <div className="min-w-45 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Text
        variant="inherit"
        as="p"
        className="mb-2 text-[10px] font-bold text-bpim-muted"
      >
        {label}
      </Text>
      <div className="flex flex-col gap-1">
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
        <div className="my-1 h-px w-full bg-bpim-overlay/60" />
        <div className="flex items-center justify-between gap-4">
          <Text
            variant="inherit"
            as="span"
            className="text-[10px] text-bpim-warning font-bold"
          >
            {t("dashboard.bpiBoxStats.efficiency")}
          </Text>
          <Text
            variant="inherit"
            as="span"
            className="font-mono text-xs text-bpim-warning font-bold"
          >
            {d.efficiency?.toFixed(1)}%
          </Text>
        </div>
        <Text
          variant="inherit"
          as="p"
          className="text-right text-[10px] text-bpim-muted"
        >
          {t("dashboard.bpiBoxStats.count")}: {d.count}
          {t("dashboard.songUnit")}
        </Text>
      </div>
    </div>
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
    <DashboardCard className="h-105 flex flex-col">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-2 shrink-0">
          <Text
            variant="inherit"
            as="h3"
            className="text-sm font-bold uppercase text-bpim-muted"
          >
            {TITLE_MAP[groupBy]}
          </Text>
          <HelpTooltip>
            <BpiBoxHelpContent />
          </HelpTooltip>
        </div>

        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex overflow-hidden rounded border border-bpim-border bg-bpim-surface">
            {(["day", "week", "month"] as const).map((v) => (
              <button
                key={v}
                onClick={() => onGroupByChange(v)}
                className={`px-2 py-0.5 text-[10px] transition-colors ${
                  groupBy === v
                    ? "bg-bpim-primary text-bpim-surface"
                    : "text-bpim-muted hover:bg-bpim-overlay"
                }`}
              >
                {v === "day"
                  ? t("dashboard.bpiHistory.day")
                  : v === "week"
                    ? t("dashboard.bpiHistory.week")
                    : t("dashboard.bpiHistory.month")}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1.5 text-[10px] text-bpim-muted">
            <button
              onClick={() => setEfficiencyOverride(!efficiencyVisible)}
              className={`flex items-center gap-1 transition-opacity ${efficiencyVisible ? "opacity-100" : "opacity-40"}`}
            >
              <Text
                variant="inherit"
                as="span"
                className="inline-block h-px w-3 border-t border-dashed border-bpim-warning"
              />{" "}
              {t("dashboard.bpiBoxStats.efficiencyPct")}
            </button>
            <button
              onClick={() => setVisible((v) => ({ ...v, median: !v.median }))}
              className={`flex items-center gap-1 transition-opacity ${visible.median ? "opacity-100" : "opacity-40"}`}
            >
              <Text
                variant="inherit"
                as="span"
                className="inline-block h-2 w-2 rounded-full bg-bpim-primary"
              />{" "}
              {t("dashboard.bpiBoxStats.periodBpi")}
            </button>
            <button
              onClick={() => setVisible((v) => ({ ...v, band: !v.band }))}
              className={`flex items-center gap-1 transition-opacity ${visible.band ? "opacity-100" : "opacity-40"}`}
            >
              <Text
                variant="inherit"
                as="span"
                className="inline-block h-2 w-3 rounded-sm bg-bpim-primary opacity-20"
              />{" "}
              {t("dashboard.bpiBoxStats.band2575")}
            </button>
            <button
              onClick={() => setVisible((v) => ({ ...v, minMax: !v.minMax }))}
              className={`flex items-center gap-1 transition-opacity ${visible.minMax ? "opacity-100" : "opacity-40"}`}
            >
              <Text
                variant="inherit"
                as="span"
                className="inline-block h-px w-3 border-t border-dashed border-bpim-muted"
              />{" "}
              {t("dashboard.bpiBoxStats.minMax")}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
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

            <Tooltip content={<BpiBoxTooltip />} cursor={{ stroke: c.grid }} />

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
    </DashboardCard>
  );
};

export default BpiBoxStatsChart;
