import { useMemo } from "react";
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
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { cn } from "@/lib/utils";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <div className="min-w-50 max-w-75 rounded-md border border-bpim-border bg-bpim-surface p-3 shadow-xl">
      <Stack gap="xs">
        <Text variant="inherit" as="p" size="10px" weight="bold" color="muted">
          {label}
        </Text>

        {isComparison ? (
          <>
            <Inline gap="none" align="center" justify="between">
              <Text variant="inherit" size="xs" weight="bold" color="primary">
                {myName}
              </Text>
              <Text
                variant="inherit"
                size="sm"
                weight="bold"
                color="primary"
                family="mono"
              >
                {data.myBpi?.toFixed(2)}
              </Text>
            </Inline>
            <Inline gap="none" align="center" justify="between">
              <Text variant="inherit" size="xs" weight="bold" color="warning">
                {rivalName}
              </Text>
              <Text
                variant="inherit"
                size="sm"
                weight="bold"
                color="warning"
                family="mono"
              >
                {data.rivalBpi?.toFixed(2)}
              </Text>
            </Inline>
            <div className="my-1 h-px w-full bg-bpim-overlay/60" />
            <Inline gap="none" align="center" justify="between">
              <Text variant="caption">{t("dashboard.bpiHistory.diff")}</Text>
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "font-mono text-xs font-bold",
                  (data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0
                    ? "text-bpim-success"
                    : "text-bpim-danger",
                )}
              >
                {(data.myBpi ?? 0) - (data.rivalBpi ?? 0) > 0 ? "+" : ""}
                {((data.myBpi ?? 0) - (data.rivalBpi ?? 0)).toFixed(2)}
              </Text>
            </Inline>
          </>
        ) : (
          <>
            <Inline gap="xl" align="center" justify="between">
              <Text
                variant="inherit"
                as="p"
                size="sm"
                weight="bold"
                color="primary"
              >
                {t("dashboard.bpiHistory.totalBpi")}: {data.myBpi?.toFixed(2)}
              </Text>
              <Text variant="caption">
                {t("dashboard.bpiHistory.cumulative")}: {data.count}
                {t("dashboard.songUnit")}
              </Text>
            </Inline>
            {data.updateCount > 0 && (
              <>
                <div className="my-2 h-px w-full bg-bpim-overlay/60" />
                <Text
                  variant="inherit"
                  as="p"
                  size="10px"
                  weight="bold"
                  color="success"
                >
                  UPDATED: {data.updateCount} items
                </Text>
                <Stack
                  maxHeight="30"
                  paddingRight="xs"
                  gap="xs"
                  fullWidth
                  scrollable
                >
                  {data.updatedSongs?.map((song, idx) => {
                    const bpiDiff = song.newBpi - (song.prevBpi ?? song.newBpi);
                    return (
                      <Stack key={idx} gap="none">
                        <Text
                          as="p"
                          variant="inherit"
                          size="10px"
                          color="text-soft"
                        >
                          • {song.title}
                        </Text>
                        <Inline asChild align="center" gap="xs">
                          <Text
                            className="pl-2.5"
                            as="div"
                            variant="caption"
                            family="mono"
                          >
                            <span>
                              {song.prevExScore ?? "-"} → {song.newExScore}
                            </span>
                            <Text
                              as="span"
                              variant="inherit"
                              color="text-faint"
                            >
                              /
                            </Text>
                            <span>
                              {song.prevBpi?.toFixed(2) ?? "-"} →{" "}
                              {song.newBpi.toFixed(2)}
                            </span>
                            {song.prevBpi !== null && (
                              <Text
                                variant="inherit"
                                as="span"
                                className={cn(
                                  "font-bold",
                                  bpiDiff > 0
                                    ? "text-bpim-success"
                                    : bpiDiff < 0
                                      ? "text-bpim-danger"
                                      : "text-bpim-muted",
                                )}
                              >
                                ({bpiDiff > 0 ? "+" : ""}
                                {bpiDiff.toFixed(2)})
                              </Text>
                            )}
                          </Text>
                        </Inline>
                      </Stack>
                    );
                  })}
                </Stack>
              </>
            )}
          </>
        )}
      </Stack>
    </div>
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
  myData?: BpiHistoryItem[];
  rivalData?: BpiHistoryItem[];
  isLoading: boolean;
  myName?: string;
  rivalName?: string;
  groupBy: StatsGroupBy;
  onGroupByChange: (g: StatsGroupBy) => void;
  ratchetHistory: RatchetHistoryProps;
}

const TotalBpiHistoryChart = ({
  myData,
  rivalData,
  isLoading,
  myName,
  rivalName,
  groupBy,
  onGroupByChange,
  ratchetHistory,
}: UnifiedBpiHistoryChartProps) => {
  const c = useChartColors();
  const { t } = useTranslation();
  const effectiveMyName = myName ?? t("dashboard.me");
  const effectiveRivalName = rivalName ?? t("dashboard.rival");
  const GROUP_BY_OPTIONS: { value: StatsGroupBy; label: string }[] = [
    { value: "day", label: t("dashboard.bpiHistory.day") },
    { value: "week", label: t("dashboard.bpiHistory.week") },
    { value: "month", label: t("dashboard.bpiHistory.month") },
  ];
  const TITLE_MAP: Record<StatsGroupBy, string> = {
    day: t("dashboard.bpiHistory.titleDay"),
    week: t("dashboard.bpiHistory.titleWeek"),
    month: t("dashboard.bpiHistory.titleMonth"),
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

  if (isLoading) return <TotalBpiHistorySkeleton />;
  if (chartData.length === 0) return null;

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
    <DashboardCard className="h-105 flex flex-col">
      <Inline
        gapX="xl"
        gapY="lg"
        wrap
        align="start"
        justify="between"
        noShrink
        marginBottom="xl"
      >
        <Text as="h3" variant="section-eyebrow">
          {TITLE_MAP[groupBy]}
        </Text>
        <Inline gap="lg" align="center">
          <Button
            variant="ghost"
            size="icon-sm"
            transition="transform"
            activeScale="xs"
            title={t("dashboard.currentBpi.ratchetHistory.trigger")}
            onClick={() => ratchetHistory.onOpenChange(true)}
          >
            <ChartSplineIcon className="size-4" />
          </Button>
          <Inline
            overflow="hidden"
            radius="base"
            textSize="10px"
            gap="none"
            align="stretch"
            border="default"
          >
            {GROUP_BY_OPTIONS.map(({ value, label }) => (
              <Button
                key={value}
                onClick={() => onGroupByChange(value)}
                paddingX={"md"}
                paddingY={"micro"}
                transition={"colors"}
                background={groupBy === value ? "primary" : undefined}
                foreground={
                  !(groupBy === value)
                    ? "muted"
                    : groupBy === value
                      ? "surface"
                      : undefined
                }
                hoverBackground={
                  !(groupBy === value) ? "overlay-base" : undefined
                }
              >
                {label}
              </Button>
            ))}
          </Inline>
          {rivalData && (
            <Inline gap="xl" align="center">
              <Inline gap="sm" align="center">
                <div className="h-0.5 w-3 bg-bpim-primary" />
                <Text variant="inherit" size="xs" weight="bold" color="primary">
                  {effectiveMyName}
                </Text>
              </Inline>
              <Inline gap="sm" align="center">
                <div className="h-0.5 w-3 border-t-2 border-dashed border-bpim-warning bg-transparent" />
                <Text variant="inherit" size="xs" weight="bold" color="warning">
                  {effectiveRivalName}
                </Text>
              </Inline>
            </Inline>
          )}
        </Inline>
      </Inline>
      <div className="flex-1 w-full min-h-0">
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
                      ReadonlyArray<{ payload: ChartDataPoint }> | undefined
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
              />
            )}

            <Line
              type="monotone"
              dataKey="myBpi"
              stroke={c.primary}
              strokeWidth={2}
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
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <RatchetHistoryDialog
        isOpen={ratchetHistory.isOpen}
        onOpenChange={ratchetHistory.onOpenChange}
        data={ratchetHistory.data}
        isLoading={ratchetHistory.isLoading}
        groupBy={ratchetHistory.groupBy}
        onGroupByChange={ratchetHistory.onGroupByChange}
      />
    </DashboardCard>
  );
};

export default TotalBpiHistoryChart;
