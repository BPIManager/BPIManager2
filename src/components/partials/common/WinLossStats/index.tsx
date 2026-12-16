import { Swords, ChevronDown, ChevronUp } from "lucide-react";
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
  myName?: string;
  rivalName?: string;
  /** 勝敗推移グラフを初期表示で開くか（未指定は開く） */
  defaultExpanded?: boolean;
}

interface StatBoxProps {
  label: string;
  value: number;
  color: string;
}

const StatBox = ({ label, value, color }: StatBoxProps) => (
  <Flex direction="col" align="center" gap={0}>
    <Text fontSize="xl" fontWeight="black" leading="none" className={color}>
      {value}
    </Text>
    <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
      {label}
    </Text>
  </Flex>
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

  if (error)
    return (
      <Box asChild minH={36}>
        <FetchErrorState error={error} />
      </Box>
    );

  return (
    <Flex mt={3} direction="col" gap={2}>
      <Flex align="center" gap={3}>
        <Flex align="center" gap={1}>
          <Box h={2} w={2} rounded="sm" bg="red-400/70" />
          <Text fontSize="2xs" color="bpim-muted">
            {myName ?? t("winLoss.me")}
          </Text>
        </Flex>
        <Flex align="center" gap={1}>
          <Box h={2} w={2} rounded="sm" bg="blue-400/70" />
          <Text fontSize="2xs" color="bpim-muted">
            {rivalName ?? t("winLoss.rival")}
          </Text>
        </Flex>
      </Flex>

      {chartData.length === 0 ? (
        <Flex h={36} align="center" justify="center">
          <Text fontSize="2xs" color="bpim-muted">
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
                    <Box
                      rounded="md"
                      border
                      borderColor="bpim-border"
                      bg="bpim-surface"
                      p={2}
                      shadow="xl"
                      fontSize="2xs"
                    >
                      <Text as="p" fontWeight="bold" color="bpim-muted" mb={1}>
                        {label}
                      </Text>
                      <Text
                        as="p"
                        fontFamily="mono"
                        fontWeight="bold"
                        color={d.cumulative >= 0 ? "red-400" : "blue-400"}
                      >
                        {t("winLoss.cumulative")}: {d.cumulative > 0 ? "+" : ""}
                        {d.cumulative}
                      </Text>
                      <Text as="p" color="bpim-muted">
                        {t("winLoss.daily")}: {d.delta > 0 ? "+" : ""}
                        {d.delta}
                      </Text>
                    </Box>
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
    <Flex direction="col" gap={3}>
      <Flex align="center" gap={2}>
        <Box as={Swords} h={3} w={3} color="bpim-muted" />
        <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
          WIN / LOSS STATS
        </Text>
      </Flex>

      <Grid cols={{ base: 1, sm: 2 }} gap={4}>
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
            <Box
              key={lv}
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-surface-2/40"
              p={4}
            >
              <Flex mb={3} justify="between" align="center">
                <Text fontSize="xs" fontWeight="bold" color="bpim-primary">
                  LEVEL {lv}
                </Text>
                <Text fontSize="2xs" fontWeight="bold" color="bpim-success">
                  {winRate}%
                </Text>
              </Flex>

              <Flex justify="around" align="center">
                <StatBox
                  label="WIN"
                  value={stats.win}
                  color="text-bpim-success"
                />
                <StatBox
                  label="DRAW"
                  value={stats.draw}
                  color="text-bpim-muted"
                />
                <StatBox
                  label="LOSE"
                  value={stats.lose}
                  color="text-bpim-danger"
                />
              </Flex>

              <Box
                mt={3}
                h={0.5}
                w="full"
                overflow="hidden"
                rounded="full"
                bg="bpim-overlay/60"
              >
                <Box
                  h="full"
                  bg="bpim-success"
                  transition="all"
                  duration={700}
                  ease="in-out"
                  style={{ width: `${winRate}%` }}
                />
              </Box>

              <>
                <Flex mt={3} justify="center">
                  <Flex
                    as="button"
                    onClick={() => toggleLevel(lv)}
                    align="center"
                    justify="center"
                    rounded="md"
                    border
                    borderColor="bpim-border"
                    bg="bpim-overlay/30"
                    p={1}
                    color="bpim-muted"
                    transition="colors"
                    _hover={{ bg: "bpim-overlay/60" }}
                    aria-label={
                      isExpanded
                        ? t("winLoss.hideHistory")
                        : t("winLoss.showHistory")
                    }
                  >
                    {isExpanded ? (
                      <Box as={ChevronUp} h={3.5} w={3.5} />
                    ) : (
                      <Box as={ChevronDown} h={3.5} w={3.5} />
                    )}
                  </Flex>
                </Flex>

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
            </Box>
          );
        })}
      </Grid>
    </Flex>
  );
};

export { WinLossStats };
