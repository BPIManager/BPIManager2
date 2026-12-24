import StackedBar from "@/components/ui/complex/data/stacked-bar/stacked-bar";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import DisclosureChevron from "@/components/ui/complex/navigation/disclosure-chevron/disclosure-chevron";
import { Button } from "@/components/ui/button";
import { useState, useMemo } from "react";
import { useWinLossHistory } from "@/hooks/social/useWinLossHistory";
import {
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import WinLossHistoryChartSkeleton from "./skeleton";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

interface WinLossEntry {
  level: number;
  win: number;
  lose: number;
  draw: number;
}

export interface WinLossStatsProps {
  winLossData: WinLossEntry[];
  viewerId?: string;
  rivalId?: string;
  /** 勝敗推移グラフを初期表示で開くか（未指定は開く） */
  defaultExpanded?: boolean;
}

const WinLossHistoryChart = ({
  viewerId,
  rivalId,
  level,
}: {
  viewerId: string;
  rivalId: string;
  level: 11 | 12;
}) => {
  const { t, locale } = useTranslation();
  const { data, isLoading, error } = useWinLossHistory(
    viewerId,
    rivalId,
    level,
    true,
  );
  const fillId = `wlFill-${level}`;
  const strokeId = `wlStroke-${level}`;

  const { chartData, gradientOffset, yTicks, xMonthTicks } = useMemo(() => {
    if (!data || data.length === 0)
      return { chartData: [], gradientOffset: 0, yTicks: [0], xMonthTicks: [] };
    const max = Math.max(0, ...data.map((d) => d.cumulative));
    const min = Math.min(0, ...data.map((d) => d.cumulative));
    const range = max - min;

    // Y軸: 4〜5刻みの粗めなtick
    const rawStep = range > 0 ? range / 4 : 1;
    const step = Math.max(1, Math.ceil(rawStep));
    const tickMin = Math.floor(min / step) * step;
    const tickMax = Math.ceil(max / step) * step;
    const yTicks: number[] = [];
    for (let v = tickMin; v <= tickMax; v += step) yTicks.push(v);

    // X軸: 各月1日のデータ日付のみ（データにない1日も含める）
    const first = new Date(data[0].date);
    const last = new Date(data[data.length - 1].date);
    const dateDates = new Set(data.map((d) => d.date));
    const cur = new Date(
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1),
    );
    if (
      cur <
      new Date(
        Date.UTC(
          first.getUTCFullYear(),
          first.getUTCMonth(),
          first.getUTCDate(),
        ),
      )
    )
      cur.setUTCMonth(cur.getUTCMonth() + 1);
    const xMonthTicks: string[] = [];
    while (cur <= last) {
      const key = cur.toISOString().slice(0, 10);
      // 実データにある最寄り日付を探す（1日が存在しない場合はスキップ）
      if (dateDates.has(key)) xMonthTicks.push(key);
      cur.setUTCMonth(cur.getUTCMonth() + 1);
    }

    return {
      chartData: data,
      gradientOffset: range > 0 ? max / range : max >= 0 ? 1 : 0,
      yTicks,
      xMonthTicks,
    };
  }, [data]);

  if (isLoading) return <WinLossHistoryChartSkeleton />;

  if (error)
    return (
      <Box asChild minH={36}>
        <FetchErrorState error={error} />
      </Box>
    );

  return (
    <Flex direction="col" gap={2}>
      {chartData.length === 0 ? (
        <Flex h={36} align="center" justify="center">
          <Text textStyle="caption" tone="muted">
            {t("winLoss.noData")}
          </Text>
        </Flex>
      ) : (
        <Box h={36} w="full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset={gradientOffset}
                    stopColor="hsl(var(--bpim-primary))"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset={gradientOffset}
                    stopColor="hsl(var(--bpim-text-muted))"
                    stopOpacity={0.35}
                  />
                </linearGradient>
                <linearGradient id={strokeId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset={gradientOffset}
                    stopColor="hsl(var(--bpim-primary))"
                    stopOpacity={1}
                  />
                  <stop
                    offset={gradientOffset}
                    stopColor="hsl(var(--bpim-text-muted))"
                    stopOpacity={1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--bpim-overlay))"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                ticks={xMonthTicks}
                tickFormatter={(v: string) => {
                  const d = new Date(v);
                  return new Intl.DateTimeFormat(locale, {
                    month: "short",
                    timeZone: "UTC",
                  }).format(d);
                }}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--bpim-text-muted))", fontSize: 9 }}
                interval={0}
              />
              <YAxis
                ticks={yTicks}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--bpim-text-muted))", fontSize: 9 }}
                allowDecimals={false}
              />
              <ReferenceLine
                y={0}
                stroke="hsl(var(--bpim-text-muted))"
                strokeDasharray="4 2"
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as {
                    delta: number;
                    cumulative: number;
                  };
                  return (
                    <Surface
                      display="flex"
                      variant="floating"
                      padding="md"
                      direction="col"
                      gap={1}
                      textStyle="caption"
                    >
                      <Text as="p" textStyle="strong" tone="muted">
                        {label}
                      </Text>
                      <Text
                        as="p"
                        textStyle="strong"
                        numeric
                        tone={d.cumulative >= 0 ? "primary" : "muted"}
                      >
                        {t("winLoss.cumulative")}: {d.cumulative > 0 ? "+" : ""}
                        {d.cumulative}
                      </Text>
                      <Text as="p" tone="muted">
                        {t("winLoss.daily")}: {d.delta > 0 ? "+" : ""}
                        {d.delta}
                      </Text>
                    </Surface>
                  );
                }}
                cursor={{ stroke: "var(--bpim-overlay)" }}
              />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke={`url(#${strokeId})`}
                strokeWidth={2}
                fill={`url(#${fillId})`}
                dot={false}
                activeDot={{ r: 3 }}
                animationDuration={800}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Flex>
  );
};

const WinLossStats = ({
  winLossData,
  viewerId,
  rivalId,
  defaultExpanded = true,
}: WinLossStatsProps) => {
  const { t, tFormat } = useTranslation();
  const [expandedLevels, setExpandedLevels] = useState<Set<number>>(
    new Set(defaultExpanded ? [11, 12] : []),
  );

  const toggleLevel = (lv: number) =>
    setExpandedLevels((prev) => {
      const next = new Set(prev);
      if (next.has(lv)) {
        next.delete(lv);
      } else {
        next.add(lv);
      }
      return next;
    });

  return (
    <Grid cols={{ base: 1, md: 2 }} gap={4}>
      {([11, 12] as const).map((lv) => {
        const stats = winLossData.find((s) => s.level === lv) ?? {
          win: 0,
          lose: 0,
          draw: 0,
        };
        const total = stats.win + stats.lose + stats.draw;
        const margin = stats.win - stats.lose;
        const isExpanded = expandedLevels.has(lv);

        return (
          <DashCard key={lv} hue="rival" gap={3}>
            <CardLead
              title={tFormat("winLoss.title", { level: lv })}
              figure={{
                value: margin > 0 ? `+${margin}` : String(margin),
                tone: margin > 0 ? "primary" : "default",
                label: t(
                  margin > 0
                    ? "rivals.card.ahead"
                    : margin < 0
                      ? "rivals.card.behind"
                      : "rivals.card.even",
                ),
                sub: tFormat("dashboard.figure.songs", { count: total }),
                aside: [
                  {
                    label: t("dashboard.figure.winRate"),
                    value: `${total > 0 ? Math.round((stats.win / total) * 100) : 0}%`,
                  },
                ],
              }}
              actions={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-expanded={isExpanded}
                  onClick={() => toggleLevel(lv)}
                  aria-label={
                    isExpanded
                      ? t("winLoss.hideHistory")
                      : t("winLoss.showHistory")
                  }
                >
                  <DisclosureChevron open={isExpanded} />
                </Button>
              }
            />
            <StackedBar
              midline
              segments={[
                { count: stats.win, tone: "primary" },
                { count: stats.draw, tone: "neutral" },
                { count: stats.lose, tone: "overlay" },
              ]}
            />
            {isExpanded && (
              <WinLossHistoryChart
                viewerId={viewerId!}
                rivalId={rivalId!}
                level={lv}
              />
            )}
          </DashCard>
        );
      })}
    </Grid>
  );
};

export { WinLossStats };
