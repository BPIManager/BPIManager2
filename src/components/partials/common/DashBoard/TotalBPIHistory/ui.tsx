import { BOING_CHART } from "@/lib/motion";
import WhenVisible from "@/components/ui/complex/media/when-visible/when-visible";
import { useMemo, useState } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  Rectangle,
  Area,
  ReferenceLine,
} from "recharts";
import { ChartSplineIcon } from "lucide-react";
import {
  BpiHistoryItem,
  BpiHistoryUpdatedSong,
} from "@/types/stats/bpiHistory";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import TotalBpiHistorySkeleton from "@/components/partials/common/DashBoard/TotalBPIHistory/skeleton";
import RatchetHistoryDialog from "@/components/partials/common/DashBoard/Dialogs/RatchetHistory";
import { Button } from "@/components/ui/button";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import RivalLegend from "@/components/ui/complex/user/rival-legend/rival-legend";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

interface UpdateBarProps {
  payload?: { rivalBpi?: number; updateCount: number };
  primaryColor: string;
  [key: string]: unknown;
}

const UpdateBar = (props: UpdateBarProps) => {
  const { payload, primaryColor } = props;
  if (!payload) return null;
  if (payload.rivalBpi !== undefined) return null;
  const fill = payload.updateCount > 0 ? primaryColor : "transparent";
  return (
    <Rectangle {...props} fill={fill} opacity={0.3} radius={[2, 2, 0, 0]} />
  );
};

interface ChartDataPoint {
  date: string;
  myBpi?: number;
  rivalBpi?: number;
  updateCount: number;
  updatedSongs?: BpiHistoryUpdatedSong[];
  count?: number;
}

interface HistoryTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: ChartDataPoint }>;
  label?: string | number;
  myName?: string;
  rivalName?: string;
}

const HistoryTooltip = ({
  active,
  payload,
  label,
  myName,
  rivalName,
}: HistoryTooltipProps) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  const isComparison = data.rivalBpi !== undefined;

  return (
    <Surface variant="floating" padding="md" minW={50} maxW={75}>
      <Flex direction="col" gap={1}>
        <Text as="p" textStyle="label" tone="muted">
          {label}
        </Text>

        {isComparison ? (
          <>
            <Flex align="center" justify="between">
              <Text textStyle="bodyStrong" tone="primary">
                {myName}
              </Text>
              <Text textStyle="heading" numeric tone="primary">
                {data.myBpi?.toFixed(2)}
              </Text>
            </Flex>
            <Flex align="center" justify="between">
              <Text textStyle="bodyStrong" tone="warning">
                {rivalName}
              </Text>
              <Text textStyle="heading" numeric tone="warning">
                {data.rivalBpi?.toFixed(2)}
              </Text>
            </Flex>
            <Swatch paint="track" shape="square" my={1} h="px" w="full" />
            <Flex align="center" justify="between">
              <Text textStyle="caption" tone="muted">
                {t("dashboard.bpiHistory.diff")}
              </Text>
              <Text
                textStyle="bodyStrong"
                numeric
                tone={
                  (data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0
                    ? "success"
                    : "danger"
                }
              >
                {(data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0 ? "+" : ""}
                {((data.myBpi ?? 0) - (data.rivalBpi ?? 0)).toFixed(2)}
              </Text>
            </Flex>
          </>
        ) : (
          <>
            <Flex align="center" justify="between" gap={4}>
              <Text as="p" textStyle="heading" tone="primary">
                {t("dashboard.bpiHistory.totalBpi")}: {data.myBpi?.toFixed(2)}
              </Text>
              <Text textStyle="caption" tone="muted">
                {t("dashboard.bpiHistory.cumulative")}: {data.count}
                {t("dashboard.songUnit")}
              </Text>
            </Flex>
            {data.updateCount > 0 && (
              <>
                <Swatch paint="track" shape="square" h="px" w="full" />
                <Text as="p" textStyle="label" tone="success">
                  UPDATED: {data.updateCount} items
                </Text>
                <Flex
                  maxH={30}
                  w="full"
                  direction="col"
                  gap={1}
                  overflowY="auto"
                  padR="xs"
                >
                  {data.updatedSongs?.map((song, idx) => {
                    const bpiDiff = song.newBpi - (song.prevBpi ?? song.newBpi);
                    return (
                      <Flex key={idx} direction="col">
                        <Text as="p" textStyle="caption" tone="default">
                          • {song.title}
                        </Text>
                        <Flex
                          align="center"
                          gap={1}
                          padL="sm"
                          textStyle="caption"
                          numeric
                          tone="muted"
                        >
                          <span>
                            {song.prevExScore ?? "-"} → {song.newExScore}
                          </span>
                          <Text tone="muted">/</Text>
                          <span>
                            {song.prevBpi?.toFixed(2) ?? "-"} →{" "}
                            {song.newBpi.toFixed(2)}
                          </span>
                          {song.prevBpi !== null && (
                            <Text
                              textStyle="strong"
                              tone={
                                bpiDiff > 0
                                  ? "success"
                                  : bpiDiff < 0
                                    ? "danger"
                                    : "muted"
                              }
                            >
                              ({bpiDiff > 0 ? "+" : ""}
                              {bpiDiff.toFixed(2)})
                            </Text>
                          )}
                        </Flex>
                      </Flex>
                    );
                  })}
                </Flex>
              </>
            )}
          </>
        )}
      </Flex>
    </Surface>
  );
};

const DEFAULT_WINDOW: Record<StatsGroupBy, number> = {
  day: 30,
  week: 26,
  month: 12,
};

interface RatchetHistoryProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  data?: BpiHistoryItem[];
  isLoading: boolean;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
}

interface UnifiedBpiHistoryChartProps {
  /** 総合BPIの母数にした譜面の範囲（例: "☆11+☆12"） */
  scopeLabel: string;
  myData?: BpiHistoryItem[];
  rivalData?: BpiHistoryItem[];
  isLoading: boolean;
  /** 期間や絞り込みを変えた直後で、前の条件の値を出している */
  isStale?: boolean;
  myName?: string;
  rivalName?: string;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
  ratchetHistory: RatchetHistoryProps;
}

const TotalBpiHistoryChart = ({
  scopeLabel,
  myData,
  rivalData,
  isLoading,
  isStale = false,
  myName,
  rivalName,
  groupBy,
  onGroupByChange,
  ratchetHistory,
}: UnifiedBpiHistoryChartProps) => {
  const c = useChartColors();
  const { t, tFormat } = useTranslation();
  const effectiveMyName = myName ?? t("dashboard.me");
  const effectiveRivalName = rivalName ?? t("dashboard.rival");
  const GROUP_BY_OPTIONS: { value: StatsGroupBy; label: string }[] = [
    { value: "day", label: t("dashboard.bpiHistory.day") },
    { value: "week", label: t("dashboard.bpiHistory.week") },
    { value: "month", label: t("dashboard.bpiHistory.month") },
  ];
  const TITLE_MAP: Record<StatsGroupBy, string> = {
    day: tFormat("dashboard.bpiHistory.titleDay", { scope: scopeLabel }),
    week: tFormat("dashboard.bpiHistory.titleWeek", { scope: scopeLabel }),
    month: tFormat("dashboard.bpiHistory.titleMonth", { scope: scopeLabel }),
  };

  const { chartData, ticks, startIndex } = useMemo(() => {
    if (!myData && !rivalData)
      return { chartData: [], ticks: [], startIndex: 0 };

    const dateSet = new Set<string>();
    myData?.forEach((d) => dateSet.add(d.date));
    rivalData?.forEach((d) => dateSet.add(d.date));
    const allDates = Array.from(dateSet).sort();

    const myMap = new Map(myData?.map((d) => [d.date, d]));
    const rivalMap = new Map(rivalData?.map((d) => [d.date, d]));

    let lastMy: BpiHistoryItem | null = null;
    let lastRival: BpiHistoryItem | null = null;

    const merged = allDates.map((date) => {
      const myEntry = myMap.get(date);
      const rivalEntry = rivalMap.get(date);
      if (myEntry) lastMy = myEntry;
      if (rivalEntry) lastRival = rivalEntry;

      return {
        date,
        myBpi: myEntry?.totalBpi ?? lastMy?.totalBpi,
        rivalBpi: rivalData
          ? (rivalEntry?.totalBpi ?? lastRival?.totalBpi)
          : undefined,
        updateCount: myEntry?.updatedSongs?.length || 0,
        updatedSongs: myEntry?.updatedSongs || [],
        count: myEntry?.count || lastMy?.count,
      };
    });

    const interval = Math.max(1, Math.floor(merged.length / 10));
    const calculatedTicks = merged
      .filter((_, i) => i % interval === 0 || i === merged.length - 1)
      .map((d) => d.date);

    return {
      chartData: merged,
      ticks: calculatedTicks,
      startIndex: Math.max(0, merged.length - DEFAULT_WINDOW[groupBy]),
    };
  }, [myData, rivalData, groupBy]);

  // 下のつまみで選んだ範囲。データが変わったら既定の範囲に戻す
  const [picked, setPicked] = useState<{
    data: typeof chartData;
    start: number;
    end: number;
  } | null>(null);

  if (isLoading) return <TotalBpiHistorySkeleton />;
  if (chartData.length === 0) return null;

  const range =
    picked?.data === chartData
      ? picked
      : { start: startIndex, end: chartData.length - 1 };
  const shown = chartData.slice(range.start, range.end + 1);
  const first = shown[0];
  const last = shown[shown.length - 1];
  const growthOf = (from?: number, to?: number) => {
    const diff = (to ?? 0) - (from ?? 0);
    return `${diff > 0 ? "+" : ""}${diff.toFixed(2)}`;
  };
  const updates = shown.reduce((sum, d) => sum + d.updateCount, 0);

  const formatDate = (value: string, index: number) => {
    if (groupBy === "month") {
      const [year, month] = value.split("-");
      const prevYear = ticks[index - 1]?.split("-")[0];
      return index === 0 || year !== prevYear
        ? `${year}/${parseInt(month)}`
        : `${parseInt(month)}月`;
    }
    const date = new Date(value);
    return index === 0 ||
      date.getFullYear() !== new Date(ticks[index - 1]).getFullYear()
      ? `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
      : `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <DashCard hue="growth" gap={3} stale={isStale}>
      <CardLead
        title={TITLE_MAP[groupBy]}
        figure={{
          value: growthOf(first?.myBpi, last?.myBpi),
          label: t("dashboard.figure.growth"),
          sub: tFormat("dashboard.figure.since", {
            date: first?.date ?? "",
          }),
          aside: rivalData
            ? [
                {
                  label: tFormat("dashboard.figure.rivalGrowth", {
                    name: effectiveRivalName,
                  }),
                  value: growthOf(first?.rivalBpi, last?.rivalBpi),
                },
              ]
            : [
                {
                  label: t("dashboard.figure.updates"),
                  value: tFormat("dashboard.figure.songs", {
                    count: updates,
                  }),
                },
              ],
        }}
        actions={
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              title={t("dashboard.currentBpi.ratchetHistory.trigger")}
              onClick={() => ratchetHistory.onOpenChange(true)}
            >
              <Box as={ChartSplineIcon} size={4} />
            </Button>
            <SegmentedControl
              size="sm"
              label={TITLE_MAP[groupBy]}
              value={groupBy}
              onChange={onGroupByChange}
              options={GROUP_BY_OPTIONS}
            />
          </>
        }
      />
      {rivalData && (
        <Flex justify="end">
          <RivalLegend
            marker="line"
            myName={effectiveMyName}
            rivalName={effectiveRivalName}
          />
        </Flex>
      )}
      {/* 見出しが折り返しても、グラフの高さは変えない */}
      <Box w="full" h={{ base: 65, lg: 75 }}>
        <WhenVisible>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={c.grid}
                vertical={false}
              />
              <XAxis
                dataKey="date"
                ticks={ticks}
                tickFormatter={formatDate}
                stroke={c.muted}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                minTickGap={20}
              />
              <YAxis
                domain={["dataMin - 1", "dataMax + 1"]}
                stroke={c.muted}
                fontSize={10}
                tickFormatter={(v) => v.toFixed(1)}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <YAxis yAxisId="right" hide />

              <Tooltip
                content={(props) => (
                  <HistoryTooltip
                    active={props.active}
                    payload={
                      props.payload as
                        | ReadonlyArray<{ payload: ChartDataPoint }>
                        | undefined
                    }
                    label={props.label}
                    myName={effectiveMyName}
                    rivalName={effectiveRivalName}
                  />
                )}
                cursor={{ stroke: c.grid }}
              />

              {!rivalData && (
                <Bar
                  yAxisId="right"
                  dataKey="updateCount"
                  barSize={4}
                  shape={<UpdateBar primaryColor={c.primary} />}
                  {...BOING_CHART}
                />
              )}

              {!rivalData && first?.myBpi !== undefined && (
                <ReferenceLine
                  y={first.myBpi}
                  stroke={c.primary}
                  strokeDasharray="2 4"
                />
              )}
              {!rivalData && first?.myBpi !== undefined && (
                <Area
                  type="monotone"
                  dataKey="myBpi"
                  baseValue={first.myBpi}
                  stroke="none"
                  fill={c.primary}
                  fillOpacity={0.28}
                  activeDot={false}
                  connectNulls
                  animationDuration={1000}
                />
              )}

              <Line
                type="monotone"
                dataKey="myBpi"
                stroke={c.primary}
                strokeWidth={3}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: c.surface,
                  stroke: c.primary,
                  strokeWidth: 2,
                }}
                connectNulls
                animationDuration={1000}
              />

              {rivalData && (
                <Line
                  type="monotone"
                  dataKey="rivalBpi"
                  stroke={c.warning}
                  strokeWidth={2}
                  dot={false}
                  strokeDasharray="5 5"
                  connectNulls
                  animationDuration={1200}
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

      <RatchetHistoryDialog
        scopeLabel={scopeLabel}
        isOpen={ratchetHistory.isOpen}
        onOpenChange={ratchetHistory.onOpenChange}
        data={ratchetHistory.data}
        isLoading={ratchetHistory.isLoading}
        groupBy={ratchetHistory.groupBy}
        onGroupByChange={ratchetHistory.onGroupByChange}
      />
    </DashCard>
  );
};

export default TotalBpiHistoryChart;
