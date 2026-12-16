"use client";

import { useMemo, useEffect, useState } from "react";
import { AAA_RATIO, MAX_MINUS_RATIO } from "@/constants/iidx/rankBorders";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Rectangle,
  LabelList,
  Label as RechartsLabel,
  TooltipProps,
} from "recharts";
import { SongWithScore } from "@/types/songs/score";
import { Separator } from "@/components/ui/separator";
import { useChartColors } from "@/hooks/common/useChartColors";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface ChartDataItem {
  label: string;
  name?: string;
  count: number;
  bpi: number;
  kind?: "you" | "target";
  color?: string;
  /** X軸に出す短縮表記。未指定なら label をそのまま出す */
  tick?: string;
}

interface BPIAnimatedChartProps {
  data: ChartDataItem[];
  maxScore: number;
  song: SongWithScore;
  refScore?: number;
  refLabel?: string;
}

interface CustomBarProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  index?: number;
  payload?: ChartDataItem;
  c: ReturnType<typeof useChartColors>;
  animate?: boolean;
}

interface CustomLabelProps {
  x?: string | number;
  y?: string | number;
  width?: string | number;
  index?: number;
  chartData: ChartDataItem[];
  youScore: number;
}

interface CustomTooltipProps extends TooltipProps<number, string> {
  chartData: ChartDataItem[];
  label: string | number | undefined;
  youScore: number;
  maxScore: number;
  refScore?: number;
  refLabel?: string;
}

interface AxisTickProps {
  x?: string | number;
  y?: string | number;
  payload?: { value: string };
  chartData: ChartDataItem[];
  mutedColor: string;
}

const AxisTick = ({ x, y, payload, chartData, mutedColor }: AxisTickProps) => {
  if (x === undefined || y === undefined || !payload) return null;
  const item = chartData.find((d) => d.label === payload.value);
  return (
    <text
      x={Number(x)}
      y={Number(y) + 12}
      textAnchor="middle"
      fill={item?.color ?? mutedColor}
      fontSize={10}
      fontWeight="bold"
    >
      {item?.tick ?? payload.value}
    </text>
  );
};

const CustomBarShape = (props: CustomBarProps) => {
  const { x, y, index, payload, c, animate } = props;
  if (!payload || x === undefined || y === undefined) return null;

  const isYou = payload.kind === "you";
  const isTarget = payload.kind === "target";

  return (
    <Rectangle
      {...props}
      fill={isYou ? c.warning : isTarget ? payload.color : c.primary}
      fillOpacity={isYou || isTarget ? 1 : 0.5}
      radius={[4, 4, 0, 0]}
      style={
        animate
          ? {
              transformBox: "fill-box",
              transformOrigin: "bottom",
              animation: `bpimBarIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) ${(index ?? 0) * 20}ms both`,
            }
          : undefined
      }
    />
  );
};

const DataLabel = (props: CustomLabelProps) => {
  const { x, y, width, index, chartData, youScore } = props;
  if (
    x === undefined ||
    y === undefined ||
    width === undefined ||
    index === undefined ||
    !chartData[index]
  ) {
    return null;
  }

  const item = chartData[index];
  const value = item.count;
  const isYou = item.kind === "you";
  const _x = Number(x);
  const _y = Number(y);
  const _width = Number(width);

  const diff = value - youScore;
  const diffColor = diff > 0 ? "#ef4444" : "#22c55e";

  return (
    <g>
      <Box asChild fontSize="2xs" fontWeight="bold" fontFamily="mono">
        <text
          x={_x + _width / 2}
          y={_y - 18}
          fill={isYou ? "#fbbf24" : (item.color ?? "#3b82f6")}
          textAnchor="middle"
        >
          {value}
        </text>
      </Box>
      {!isYou && (
        <Box asChild fontSize="2xs" fontWeight="bold" fontFamily="mono">
          <text
            x={_x + _width / 2}
            y={_y - 6}
            fill={diffColor}
            textAnchor="middle"
          >
            {diff > 0 ? `+${diff}` : diff}
          </text>
        </Box>
      )}
    </g>
  );
};

const ChartTooltip = ({
  active,
  label,
  chartData,
  youScore,
  maxScore,
  refScore,
  refLabel,
}: CustomTooltipProps) => {
  if (!active || !label) return null;

  const data = chartData.find((d) => d.label === label);
  if (!data) return null;

  const score = data.count;
  const isYou = data.kind === "you";
  const isTarget = data.kind === "target";
  const rate = ((score / maxScore) * 100).toFixed(2);
  const diff = score - youScore;
  const refDiff = isYou && refScore != null ? score - refScore : null;

  return (
    <Box
      rounded="lg"
      border
      borderColor="bpim-border"
      bg="bpim-surface/90"
      p={3}
      shadow="2xl"
      backdropBlur="md"
    >
      <Flex direction="col" gap={1.5}>
        <Text as="p" fontSize="2xs" color="bpim-primary">
          {isYou
            ? `BPI: ${data.bpi.toFixed(2)}`
            : isTarget
              ? `${data.name ?? data.label} BPI: ${data.bpi.toFixed(2)}`
              : `TARGET BPI: ${data.label}`}
        </Text>
        <Box asChild bg="bpim-overlay/60">
          <Separator />
        </Box>
        <Flex direction="col" gap={0.5}>
          <Text as="p" fontSize="sm" fontWeight="bold" color="bpim-text">
            Score: {score}
          </Text>
          <Text as="p" fontSize="2xs" color="bpim-muted">
            Rate: {rate}%
          </Text>
        </Flex>
        {!isYou && (
          <Text
            as="p"
            mt={1}
            fontSize="xs"
            fontWeight="black"
            color={diff > 0 ? "bpim-danger" : "bpim-success"}
          >
            {diff > 0 ? `あと ${diff} 点` : `${Math.abs(diff)} 点超過`}
          </Text>
        )}
        {isYou && refDiff != null && (
          <Text
            as="p"
            mt={1}
            fontSize="xs"
            fontWeight="black"
            color={refDiff >= 0 ? "bpim-success" : "bpim-danger"}
          >
            {refLabel}: {refDiff >= 0 ? `+${refDiff}` : refDiff}
          </Text>
        )}
      </Flex>
    </Box>
  );
};

export const BPIChart = ({
  data,
  maxScore,
  refScore,
  refLabel,
}: BPIAnimatedChartProps) => {
  const c = useChartColors();

  const [hasAnimated, setHasAnimated] = useState(false);
  const animate = !hasAnimated;
  useEffect(() => {
    // 初回マウント時のみアニメーションさせ、以降の再描画では止める
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasAnimated(true);
  }, []);

  const barShape = useMemo(
    () => <CustomBarShape c={c} animate={animate} />,
    [c, animate],
  );

  const chartData = useMemo(() => {
    return [...data].sort((a, b) => {
      const getVal = (d: ChartDataItem) =>
        d.kind ? d.bpi : parseFloat(d.label);
      return getVal(b) - getVal(a);
    });
  }, [data]);

  const youScore = useMemo(
    () => data.find((d) => d.kind === "you")?.count ?? 0,
    [data],
  );

  const yMin = useMemo(() => {
    const kaidenAvg = data.find((d) => d.label === "0")?.count ?? 0;
    return Math.max(0, Math.floor(kaidenAvg - maxScore * 0.08));
  }, [data, maxScore]);

  const borders = useMemo(() => {
    const ranks = [
      { label: "MAX-", ratio: MAX_MINUS_RATIO },
      { label: "AAA", ratio: AAA_RATIO },
      { label: "AA", ratio: 7 / 9 },
      { label: "A", ratio: 6 / 9 },
    ];
    return ranks
      .map((r) => ({ ...r, score: Math.ceil(maxScore * r.ratio) }))
      .filter((b) => b.score > yMin);
  }, [maxScore, yMin]);

  const legend = chartData.filter(
    (d) => d.kind === "target" && d.tick && d.tick !== d.label,
  );

  return (
    <Flex w="full" direction="col" gap={2}>
      <Box h={85} w="full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 36, right: 16, left: 16 }}>
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={(props) => (
                <AxisTick
                  {...props}
                  chartData={chartData}
                  mutedColor={c.muted}
                />
              )}
              interval={0}
            />
            <YAxis domain={[yMin, maxScore]} hide />

            <Tooltip
              content={(props) => (
                <ChartTooltip
                  active={props.active}
                  label={props.label}
                  chartData={chartData}
                  youScore={youScore}
                  maxScore={maxScore}
                  refScore={refScore}
                  refLabel={refLabel}
                />
              )}
              cursor={{ fill: c.primaryRgba(0.04) }}
              isAnimationActive={false}
            />

            {borders.map((b) => (
              <ReferenceLine
                key={b.label}
                y={b.score}
                stroke={c.warning}
                strokeOpacity={0.2}
                strokeDasharray="4 4"
              >
                <RechartsLabel
                  value={b.label}
                  position="insideBottomRight"
                  fill={c.warning}
                  fontSize={9}
                  fontWeight="black"
                  dx={20}
                />
              </ReferenceLine>
            ))}

            {refScore != null && refScore > yMin && (
              <ReferenceLine
                y={refScore}
                stroke={c.success}
                strokeOpacity={0.7}
                strokeDasharray="4 4"
              >
                <RechartsLabel
                  value={refLabel ?? "Ref"}
                  position="insideTopLeft"
                  fill={c.success}
                  fontSize={9}
                  fontWeight="black"
                  dx={20}
                />
              </ReferenceLine>
            )}

            <Bar dataKey="count" shape={barShape} isAnimationActive={false}>
              <LabelList
                dataKey="count"
                content={(props) => (
                  <DataLabel
                    x={props.x}
                    y={props.y}
                    width={props.width}
                    index={props.index}
                    chartData={chartData}
                    youScore={youScore}
                  />
                )}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
      {legend.length > 0 && (
        <Flex wrap="wrap" gapX={3} gapY={1} px={1}>
          {legend.map((d) => (
            <Text
              key={d.label}
              fontSize="2xs"
              fontWeight="bold"
              style={{ color: d.color }}
            >
              {d.tick} {d.name ?? d.label}
            </Text>
          ))}
        </Flex>
      )}
    </Flex>
  );
};
