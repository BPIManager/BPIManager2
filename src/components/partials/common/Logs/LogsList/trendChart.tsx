import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import dayjs from "@/lib/dayjs";
import { useChartColors } from "@/hooks/common/useChartColors";
import type { UpdateLog } from "@/types/logs/batches";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const COLOR = "hsl(var(--bpim-primary))";

const formatDay = (time: number) => dayjs(time).tz().format("M/D");

/** 総合BPIがどこで伸びたかの階段グラフ。更新の無い期間は平らになる（logs は新しい順） */
const TrendChart = ({ logs }: { logs: UpdateLog[] }) => {
  const c = useChartColors();
  const data = logs
    .map((log) => ({
      time: dayjs(log.createdAt).valueOf(),
      bpi: log.totalBpi,
    }))
    .reverse();

  return (
    <Box h={40} w="full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={c.grid}
            vertical={false}
          />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={formatDay}
            stroke={c.muted}
            fontSize={10}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v: number) => v.toFixed(1)}
            stroke={c.muted}
            fontSize={10}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            cursor={{ stroke: c.grid }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as
                | (typeof data)[number]
                | undefined;
              if (!active || !point) return null;
              return (
                <Surface variant="floating" padding="sm">
                  <Text as="p" textStyle="caption" tone="muted">
                    {formatDay(point.time)}
                  </Text>
                  <Text as="p" textStyle="heading" numeric tone="default">
                    {point.bpi.toFixed(2)}
                  </Text>
                </Surface>
              );
            }}
          />
          <Area
            type="stepAfter"
            dataKey="bpi"
            baseValue="dataMin"
            stroke={COLOR}
            strokeWidth={2}
            fill={COLOR}
            fillOpacity={0.2}
            animationDuration={650}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default TrendChart;
