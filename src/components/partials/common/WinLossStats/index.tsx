import { Swords, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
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
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
  myName?: string;
  rivalName?: string;
  /** 勝敗推移グラフを初期表示で開くか（未指定は開く） */
  defaultExpanded?: boolean;
}

interface StatBoxProps {
  label: string;
  value: number;
  color: "success" | "muted" | "danger";
}

const StatBox = ({ label, value, color }: StatBoxProps) => (
  <Stack gap="none" align="center">
    <Text
      as="span"
      variant="inherit"
      size="xl"
      weight="black"
      leading="none"
      color={color}
    >
      {value}
    </Text>
    <Text
      variant="inherit"
      size="8px"
      weight="bold"
      color="subtle"
      tracking="tighter"
      transform="uppercase"
    >
      {label}
    </Text>
  </Stack>
);

const WinLossHistoryChart = ({
  viewerId,
  rivalId,
  level,
  myName,
  rivalName,
}: {
  viewerId: string;
  rivalId: string;
  level: 11 | 12;
  myName?: string;
  rivalName?: string;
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

  if (error) return <FetchErrorState error={error} className="min-h-36" />;

  return (
    <Stack gap="md" marginTop="lg">
      <Inline gap="lg" align="center">
        <Inline gap="xs" align="center">
          <div className="h-2 w-2 rounded-sm bg-red-400/70" />
          <Text variant="inherit" size="9px" color="muted">
            {myName ?? t("winLoss.me")}
          </Text>
        </Inline>
        <Inline gap="xs" align="center">
          <div className="h-2 w-2 rounded-sm bg-blue-400/70" />
          <Text variant="inherit" size="9px" color="muted">
            {rivalName ?? t("winLoss.rival")}
          </Text>
        </Inline>
      </Inline>

      {chartData.length === 0 ? (
        <Inline height="36" gap="none" align="center" justify="center">
          <Text variant="caption">{t("winLoss.noData")}</Text>
        </Inline>
      ) : (
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset={gradientOffset}
                    stopColor="#ef4444"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset={gradientOffset}
                    stopColor="#3b82f6"
                    stopOpacity={0.35}
                  />
                </linearGradient>
                <linearGradient id={strokeId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset={gradientOffset}
                    stopColor="#ef4444"
                    stopOpacity={1}
                  />
                  <stop
                    offset={gradientOffset}
                    stopColor="#3b82f6"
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
                    <div className="rounded-md border border-bpim-border bg-bpim-surface p-2 shadow-xl text-[10px]">
                      <Text
                        variant="inherit"
                        as="p"
                        weight="bold"
                        color="muted"
                        marginBottom="xs"
                      >
                        {label}
                      </Text>
                      <Text
                        variant="inherit"
                        as="p"
                        className={cn(
                          "font-mono font-bold",
                          d.cumulative >= 0 ? "text-red-400" : "text-blue-400",
                        )}
                      >
                        {t("winLoss.cumulative")}: {d.cumulative > 0 ? "+" : ""}
                        {d.cumulative}
                      </Text>
                      <Text variant="inherit" as="p" color="muted">
                        {t("winLoss.daily")}: {d.delta > 0 ? "+" : ""}
                        {d.delta}
                      </Text>
                    </div>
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
        </div>
      )}
    </Stack>
  );
};

const WinLossStats = ({
  winLossData,
  viewerId,
  rivalId,
  myName,
  rivalName,
  defaultExpanded = true,
}: WinLossStatsProps) => {
  const { t } = useTranslation();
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
    <Stack gap="lg">
      <Inline gap="md" align="center">
        <Swords className="h-3 w-3 text-bpim-muted" />
        <Text variant="eyebrow">WIN / LOSS STATS</Text>
      </Inline>

      <Grid gap="xl" columns={1} smColumns={2}>
        {([11, 12] as const).map((lv) => {
          const stats = winLossData.find((s) => s.level === lv) ?? {
            win: 0,
            lose: 0,
            draw: 0,
          };
          const total = stats.win + stats.lose + stats.draw;
          const winRate =
            total > 0 ? ((stats.win / total) * 100).toFixed(1) : "0.0";
          const isExpanded = expandedLevels.has(lv);

          return (
            <div
              key={lv}
              className="rounded-xl border border-bpim-border bg-bpim-surface-2/40 p-4"
            >
              <Inline
                gap="none"
                align="center"
                justify="between"
                marginBottom="lg"
              >
                <Text variant="inherit" size="xs" weight="bold" color="primary">
                  LEVEL {lv}
                </Text>
                <Text
                  variant="strong-small"
                  color="success"
                >
                  {winRate}%
                </Text>
              </Inline>

              <Inline gap="none" align="center" justify="around">
                <StatBox label="WIN" value={stats.win} color="success" />
                <StatBox label="DRAW" value={stats.draw} color="muted" />
                <StatBox label="LOSE" value={stats.lose} color="danger" />
              </Inline>

              <div className="mt-3 h-0.5 w-full overflow-hidden rounded-full bg-bpim-overlay/60">
                <div
                  className="h-full bg-bpim-success transition-all duration-700 ease-in-out"
                  style={{ width: `${winRate}%` }}
                />
              </div>

              <>
                <Inline
                  gap="none"
                  align="stretch"
                  justify="center"
                  marginTop="lg"
                >
                  <Button
                    variant="unstyled"
                    radius="control"
                    onClick={() => toggleLevel(lv)}
                    borderSide="all"
                    borderColor="default"
                    background="overlay-faint"
                    foreground="muted"
                    transition="colors"
                    hoverBackground="overlay"
                    display="flex"
                    align="center"
                    justify="center"
                    padding="xs"
                    aria-label={
                      isExpanded
                        ? t("winLoss.hideHistory")
                        : t("winLoss.showHistory")
                    }
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </Inline>

                {isExpanded && (
                  <WinLossHistoryChart
                    viewerId={viewerId!}
                    rivalId={rivalId!}
                    level={lv}
                    myName={myName}
                    rivalName={rivalName}
                  />
                )}
              </>
            </div>
          );
        })}
      </Grid>
    </Stack>
  );
};

export { WinLossStats };
