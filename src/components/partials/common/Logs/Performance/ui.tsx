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
import { ListMusic, Upload } from "lucide-react";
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
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import ReachBar from "@/components/ui/complex/data/reach-bar/reach-bar";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
}[] = [
  {
    key: "songCount",
    labelKey: "logs.perf.metric.songs",
    format: (v) => String(Math.round(v)),
  },
  {
    key: "playMinutes",
    labelKey: "logs.perf.metric.playTime",
    format: (v) => formatMinutes(v),
  },
  {
    key: "sessionBpi",
    labelKey: "logs.summary.batchBpi",
    format: (v) => v.toFixed(2),
  },
  {
    key: "keyCount",
    labelKey: "logs.perf.metric.keys",
    format: (v) => Math.round(v).toLocaleString(),
  },
  {
    key: "scratchCount",
    labelKey: "logs.perf.metric.scratches",
    format: (v) => Math.round(v).toLocaleString(),
  },
];

const formatPercent = (percent: number) =>
  `${percent > 0 ? "+" : ""}${percent.toFixed(0)}%`;

/** 平均との比。中央の線が平均で、右端は平均の 2 倍 */
const AverageBar = ({
  value,
  average,
}: {
  value: number | null;
  average: number | null;
}) => {
  if (value === null || average === null || average <= 0) return null;
  const percent = Math.min(Math.max(value / average / 2, 0), 1) * 100;
  return (
    <Box position="relative">
      <Swatch paint="track" shape="square" h={3}>
        {percent > 0 && (
          <ReachBar percent={percent} color="hsl(var(--bpim-primary))" />
        )}
      </Swatch>
      <Swatch
        paint="current"
        shape="square"
        tone="default"
        position="absolute"
        top={0}
        bottom={0}
        left="1/2"
        w={0.5}
      />
    </Box>
  );
};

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
      <Box asChild textAlign="center" textStyle="lead" tone="muted">
        <DashCard padding="lg">{t("logs.perf.empty")}</DashCard>
      </Box>
    );
  }

  const showTowerPrompt = !data.hasTowerData && !!onOpenTowerImport;
  const [lead, ...rest] = METRICS.filter(
    (m) =>
      (m.key !== "keyCount" && m.key !== "scratchCount") || data.hasTowerData,
  ).map((m) => ({
    ...m,
    ...compareMetric(data.target, data.past, m.key, pastDays),
  }));
  const averageText = (m: typeof lead) =>
    m.average === null
      ? t("logs.perf.compare.none")
      : tFormat("logs.perf.compare.averageOf", { value: m.format(m.average) });
  const best = data.plays.reduce<(typeof data.plays)[number] | null>(
    (top, p) => (p.bpi !== null && p.bpi > (top?.bpi ?? -Infinity) ? p : top),
    null,
  );

  return (
    <Flex direction="col" gap={4}>
      <DashCard hue="activity" gap={4}>
        <CardLead
          title={t("logs.detail.tab.performance")}
          description={tFormat("logs.perf.compare.midline", {
            count: pastDays,
          })}
          actions={
            <SegmentedControl
              size="sm"
              label={tFormat("logs.perf.compare.label", { count: pastDays })}
              value={pastDays}
              onChange={setPastDays}
              options={PAST_DAYS_OPTIONS.map((n) => ({
                value: n,
                label: tFormat("logs.perf.compare.days", { count: n }),
              }))}
            />
          }
          figure={{
            value: lead.value === null ? "-" : lead.format(lead.value),
            unit: t("dashboard.songUnit"),
            label: t(lead.labelKey),
            sub: averageText(lead),
            aside:
              lead.percent === null
                ? undefined
                : [
                    {
                      label: t("logs.perf.compare.vsAverage"),
                      value: formatPercent(lead.percent),
                    },
                  ],
          }}
        >
          <AverageBar value={lead.value} average={lead.average} />
        </CardLead>

        <Grid cols={{ base: 1, sm: 2 }} gapX={8} gapY={3}>
          {rest.map((m) => (
            <Flex key={m.key} direction="col" gap={1}>
              <Flex align="baseline" justify="between" gap={2}>
                <Text textStyle="bodyStrong" tone="muted">
                  {t(m.labelKey)}
                </Text>
                <Flex align="baseline" gap={2} numeric>
                  {m.percent !== null && (
                    <Text textStyle="body" tone="muted">
                      {formatPercent(m.percent)}
                    </Text>
                  )}
                  <Text textStyle="title" tone="default">
                    {m.value === null ? "-" : m.format(m.value)}
                  </Text>
                </Flex>
              </Flex>
              <AverageBar value={m.value} average={m.average} />
              <Text textStyle="caption" tone="muted">
                {averageText(m)}
              </Text>
            </Flex>
          ))}
        </Grid>
      </DashCard>

      {showTowerPrompt && (
        <Flex
          asChild
          direction={{ base: "col", sm: "row" }}
          align={{ base: "start", sm: "center" }}
          justify="between"
          gap={3}
        >
          <DashCard padding="md">
            <Text as="p" textStyle="body" tone="muted">
              {t("logs.perf.tower.missing")}
            </Text>
            <Box asChild shrink={0} textStyle="bodyStrong">
              <Button
                shape="pill"
                size="sm"
                variant="outline"
                onClick={onOpenTowerImport}
              >
                <Box as={Upload} h={3.5} w={3.5} />
                {t("logs.perf.tower.import")}
              </Button>
            </Box>
          </DashCard>
        </Flex>
      )}

      <DashCard hue="bpi" gap={3}>
        <CardLead
          title={t("logs.perf.chart.title")}
          figure={
            best
              ? {
                  value: best.bpi!.toFixed(2),
                  label: best.title,
                  sub: t("logs.perf.chart.best"),
                }
              : undefined
          }
        />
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
                stroke="hsl(var(--bpim-primary))"
                strokeWidth={1}
                dot={{ r: 3, fill: "hsl(var(--bpim-primary))" }}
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
        <Text as="p" textStyle="caption" tone="subtle">
          {t("logs.perf.note")}
        </Text>
      </DashCard>

      <Flex justify="center">
        <Box asChild textStyle="bodyStrong">
          <Button
            shape="pill"
            size="sm"
            variant="outline"
            onClick={onOpenSongs}
          >
            <Box as={ListMusic} h={3.5} w={3.5} />
            {t("logs.perf.openSongs")}
          </Button>
        </Box>
      </Flex>
    </Flex>
  );
};

export default PerformanceView;
