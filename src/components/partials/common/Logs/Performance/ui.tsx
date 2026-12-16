import { useMemo, useState } from "react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ListMusic, TrendingDown, TrendingUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import dayjs from "@/lib/dayjs";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  compareMetric,
  movingAverage,
  type PerformanceMetric,
} from "@/utils/logs/getPerformanceComparison";
import type { PerformanceResponse } from "@/types/logs/performance";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const PAST_DAYS_OPTIONS = [7, 14, 30] as const;
const MOVING_AVERAGE_WINDOW = 5;

const formatTime = (ms: number) => dayjs(ms).tz().format("HH:mm");

const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h}h${String(m).padStart(2, "0")}m` : `${m}m`;
};

const METRICS: {
  key: PerformanceMetric;
  labelKey:
    | "logs.perf.metric.songs"
    | "logs.perf.metric.playTime"
    | "logs.summary.batchBpi"
    | "logs.perf.metric.keys"
    | "logs.perf.metric.scratches";
  format: (v: number) => string;
  /** 小数を持つ指標の差分表示桁数 */
  digits: number;
}[] = [
  {
    key: "songCount",
    labelKey: "logs.perf.metric.songs",
    format: (v) => String(Math.round(v)),
    digits: 0,
  },
  {
    key: "playMinutes",
    labelKey: "logs.perf.metric.playTime",
    format: (v) => formatMinutes(v),
    digits: 0,
  },
  {
    key: "sessionBpi",
    labelKey: "logs.summary.batchBpi",
    format: (v) => v.toFixed(2),
    digits: 2,
  },
  {
    key: "keyCount",
    labelKey: "logs.perf.metric.keys",
    format: (v) => Math.round(v).toLocaleString(),
    digits: 0,
  },
  {
    key: "scratchCount",
    labelKey: "logs.perf.metric.scratches",
    format: (v) => Math.round(v).toLocaleString(),
    digits: 0,
  },
];

interface PerformanceViewProps {
  data: PerformanceResponse;
  /** 自分のページでのみ渡す。タワー未取込のときインポート導線を出す */
  onOpenTowerImport?: () => void;
  /** 更新楽曲タブを更新日時の降順で開く */
  onOpenSongs: () => void;
}

const PerformanceView = ({
  data,
  onOpenTowerImport,
  onOpenSongs,
}: PerformanceViewProps) => {
  const { t, tFormat } = useTranslation();
  const colors = useChartColors();
  const [pastDays, setPastDays] = useState<number>(7);

  const chartData = useMemo(() => {
    const ma = movingAverage(
      data.plays.map((p) => p.bpi),
      MOVING_AVERAGE_WINDOW,
    );
    return data.plays.map((p, i) => ({
      t: p.playedAt,
      title: p.title,
      bpi: p.bpi,
      ma: ma[i] === null ? null : Math.round((ma[i] as number) * 100) / 100,
    }));
  }, [data.plays]);

  const timeDomain = useMemo((): [number, number] | undefined => {
    if (data.plays.length === 0) return undefined;
    const min = data.plays[0].playedAt;
    const max = data.plays[data.plays.length - 1].playedAt;
    const pad = Math.max((max - min) * 0.03, 60_000);
    return [min - pad, max + pad];
  }, [data.plays]);

  if (data.plays.length === 0) {
    return (
      <Box asChild p={6} textAlign="center" fontSize="sm" color="bpim-muted">
        <DashCard>{t("logs.perf.empty")}</DashCard>
      </Box>
    );
  }

  const showTowerPrompt = !data.hasTowerData && !!onOpenTowerImport;
  const visibleMetrics = METRICS.filter(
    (m) =>
      (m.key !== "keyCount" && m.key !== "scratchCount") || data.hasTowerData,
  );

  return (
    <Flex direction="col" gap={4}>
      <Flex align="center" justify="between" gap={2}>
        <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
          {tFormat("logs.perf.compare.label", { count: pastDays })}
        </Text>
        <Flex align="center" gap={1}>
          {PAST_DAYS_OPTIONS.map((n) => (
            <Box
              asChild
              key={n}
              h={7}
              rounded="full"
              px={3}
              fontSize="xs"
              fontWeight="bold"
            >
              <Button
                size="sm"
                variant={pastDays === n ? "default" : "outline"}
                onClick={() => setPastDays(n)}
              >
                {n}
              </Button>
            </Box>
          ))}
        </Flex>
      </Flex>

      <Grid cols={{ base: 2, md: 3, lg: 5 }} gap={2}>
        {visibleMetrics.map((m) => {
          const c = compareMetric(data.target, data.past, m.key, pastDays);
          const up = c.diff !== null && c.diff > 0;
          const down = c.diff !== null && c.diff < 0;
          const Icon = down ? TrendingDown : TrendingUp;
          return (
            <Flex
              asChild
              key={m.key}
              direction="col"
              align="start"
              justify="center"
              gap={1}
              p={{ base: 3, md: 4 }}
            >
              <DashCard>
                <Text fontSize="sm" fontWeight="bold" color="bpim-text">
                  {t(m.labelKey)}
                </Text>
                <Text
                  fontFamily="mono"
                  fontSize="2xl"
                  fontWeight="bold"
                  leading="tight"
                  color="bpim-text"
                >
                  {c.value === null ? "-" : m.format(c.value)}
                </Text>
                {c.average === null || c.diff === null ? (
                  <Text fontSize="2xs" color="bpim-subtle">
                    {t("logs.perf.compare.none")}
                  </Text>
                ) : (
                  <Flex direction="col" gap={0.5}>
                    <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
                      {t("logs.perf.compare.avg")} {m.format(c.average)}
                    </Text>
                    <Flex
                      as="span"
                      align="center"
                      gap={1}
                      fontFamily="mono"
                      fontSize="xs"
                      fontWeight="bold"
                      color={
                        !up && !down
                          ? "bpim-muted"
                          : down
                            ? "bpim-danger"
                            : up
                              ? "bpim-primary"
                              : undefined
                      }
                    >
                      <Box asChild h={3} w={3}>
                        <Icon />
                      </Box>
                      {up ? "+" : ""}
                      {c.diff.toFixed(m.digits)}
                      {c.percent !== null && (
                        <Text fontWeight="normal">
                          ({up ? "+" : ""}
                          {c.percent.toFixed(0)}%)
                        </Text>
                      )}
                    </Flex>
                  </Flex>
                )}
              </DashCard>
            </Flex>
          );
        })}
      </Grid>

      {showTowerPrompt && (
        <Flex
          asChild
          direction={{ base: "col", sm: "row" }}
          align={{ base: "start", sm: "center" }}
          justify="between"
          gap={3}
          p={4}
        >
          <DashCard>
            <Text as="p" fontSize="xs" color="bpim-muted">
              {t("logs.perf.tower.missing")}
            </Text>
            <Box
              asChild
              shrink={0}
              rounded="full"
              borderColor="bpim-border"
              fontSize="xs"
              fontWeight="bold"
            >
              <Button size="sm" variant="outline" onClick={onOpenTowerImport}>
                <Box as={Upload} mr={2} h={3.5} w={3.5} />
                {t("logs.perf.tower.import")}
              </Button>
            </Box>
          </DashCard>
        </Flex>
      )}

      <Flex asChild direction="col" gap={3} p={4}>
        <DashCard>
          <Text fontSize="sm" fontWeight="bold" color="bpim-text">
            {t("logs.perf.chart.title")}
          </Text>
          <Box h={64} w="full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
                <XAxis
                  dataKey="t"
                  type="number"
                  scale="time"
                  domain={timeDomain}
                  tickFormatter={formatTime}
                  tick={{ fill: colors.muted, fontSize: 10 }}
                />
                <YAxis
                  tick={{ fill: colors.muted, fontSize: 10 }}
                  width={32}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    background: colors.surface,
                    border: `1px solid ${colors.grid}`,
                    fontSize: 11,
                  }}
                  labelFormatter={(v) => formatTime(Number(v))}
                  formatter={(value, name, item) => [
                    value as number,
                    name === "bpi"
                      ? `${t("logs.perf.chart.bpi")} (${(item.payload as { title: string }).title})`
                      : t("logs.perf.chart.ma"),
                  ]}
                />
                <Line
                  dataKey="bpi"
                  stroke={colors.primary}
                  strokeWidth={1}
                  dot={{ r: 3, fill: colors.primary }}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  dataKey="ma"
                  stroke={colors.warning}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </Box>
          <Text as="p" fontSize="2xs" color="bpim-subtle">
            {t("logs.perf.note")}
          </Text>
        </DashCard>
      </Flex>

      <Flex asChild align="center" p={4}>
        <DashCard>
          <Box
            asChild
            rounded="full"
            borderColor="bpim-border"
            fontSize="xs"
            fontWeight="bold"
          >
            <Button size="sm" variant="outline" onClick={onOpenSongs}>
              <Box as={ListMusic} mr={2} h={3.5} w={3.5} />
              {t("logs.perf.openSongs")}
            </Button>
          </Box>
        </DashCard>
      </Flex>
    </Flex>
  );
};

export default PerformanceView;
