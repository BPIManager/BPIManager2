import { BOING_CHART } from "@/lib/motion";
import {
  Area,
  Bar,
  Brush,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useChartColors } from "@/hooks/common/useChartColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import { ChangeBar, RatchetTooltip } from "./tooltip";
import { SKILL_COLOR, type ChartPoint, type RatchetMetric } from "./types";

const BEST = "hsl(var(--bpim-primary))";
const ESTIMATE = "hsl(var(--bpim-text))";

/** 増減の棒は下 1/4 だけを使う。線はその上に置き、互いに重ねない */
const changeDomain = ([min, max]: readonly [number, number]): [
  number,
  number,
] => {
  const size = Math.max(Math.abs(min), Math.abs(max)) || 1;
  return [-size, size * 7];
};
const valueDomain = ([min, max]: readonly [number, number]): [
  number,
  number,
] => {
  const range = max - min || 1;
  return [min - range * 0.4, max + range * 0.05];
};

interface RatchetChartProps {
  isLoading: boolean;
  metric: RatchetMetric;
  chartData: ChartPoint[];
  ticks: string[];
  startIndex: number;
  formatDate: (value: string, index: number) => string;
}

/**
 * 推定値の線とベスト値の面（または実力指標の線）の下に、前の点からの増減を棒で並べる。
 * 線は同じ引き方にし、推定値がベスト値を超えて見えないようにする
 */
export const RatchetChart = ({
  isLoading,
  metric,
  chartData,
  ticks,
  startIndex,
  formatDate,
}: RatchetChartProps) => {
  const c = useChartColors();
  const { t } = useTranslation();

  if (isLoading)
    return (
      <Box asChild h={75} w="full" shrink={0}>
        <Skeleton />
      </Box>
    );
  if (chartData.length === 0)
    return (
      <Flex
        h={75}
        shrink={0}
        align="center"
        justify="center"
        textStyle="body"
        tone="muted"
      >
        {t("common.noData")}
      </Flex>
    );

  return (
    <Box h={75} w="full" shrink={0}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          key={metric}
          data={chartData}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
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
            domain={valueDomain}
            stroke={c.muted}
            fontSize={10}
            tickFormatter={(v: number) => v.toFixed(metric === "skill" ? 2 : 1)}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <YAxis yAxisId="change" domain={changeDomain} hide />
          <Tooltip
            cursor={{ stroke: c.grid }}
            content={({ active, payload }) => (
              <RatchetTooltip
                active={active}
                payload={
                  payload as ReadonlyArray<{ payload: ChartPoint }> | undefined
                }
                metric={metric}
              />
            )}
          />
          <Bar
            yAxisId="change"
            dataKey={metric === "skill" ? "skillDelta" : "rawDelta"}
            barSize={4}
            shape={
              <ChangeBar
                dataKey={metric === "skill" ? "skillDelta" : "rawDelta"}
              />
            }
            {...BOING_CHART}
          />
          {metric === "bpi" && (
            <Area
              type="linear"
              dataKey="ratcheted"
              stroke={BEST}
              strokeWidth={2}
              fill={BEST}
              fillOpacity={0.12}
              activeDot={false}
              connectNulls
              animationDuration={650}
            />
          )}
          <Line
            type="linear"
            dataKey={metric === "skill" ? "skill" : "raw"}
            stroke={metric === "skill" ? SKILL_COLOR : ESTIMATE}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
            connectNulls
            animationDuration={650}
          />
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
    </Box>
  );
};
