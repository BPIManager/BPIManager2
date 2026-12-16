"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { RadarCategory } from "@/types/stats/radar";
import type { ScatterPoint } from "@/hooks/metrics/useArenaAnalysis";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const ScatterTooltip = ({
  active,
  payload,
  xLabel,
}: {
  active?: boolean;
  payload?: { payload: ScatterPoint }[];
  xLabel: string;
}) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const diff = d.userBpi - d.bpi;
  return (
    <Surface
      display="flex"
      variant="floating"
      padding="sm"
      direction="col"
      gap={1}
      textStyle="body"
    >
      <Text as="p" textStyle="strong" tone="default">
        {d.title}
      </Text>
      <Text as="p" tone="muted">
        {d.difficulty}
      </Text>
      <Text as="p" numeric tone="muted">
        {xLabel}: <Text tone="default">{d.bpi.toFixed(2)}</Text>
      </Text>
      <Text as="p" numeric tone="muted">
        {t("scatter.myBpi")}: <Text tone="primary">{d.userBpi.toFixed(2)}</Text>
      </Text>
      <Text
        as="p"
        textStyle="strong"
        numeric
        tone={diff >= 0 ? "success" : "danger"}
      >
        {t("scatter.diff")}: {diff >= 0 ? "+" : ""}
        {diff.toFixed(2)}
      </Text>
    </Surface>
  );
};

interface BpiScatterChartProps {
  rank: string;
  scatterPoints: ScatterPoint[];
  axisDomain: [number, number];
  rankColor: string;
  selectedCategories: Set<RadarCategory>;
  user: { userId: string } | null | undefined;
  userLoading: boolean;
  /** カードタイトルの上書き（省略時: "{rank} 平均BPI vs 自分のBPI"）*/
  title?: string;
  /** X軸・ツールチップのラベル上書き（省略時: "{rank}平均BPI"）*/
  xLabel?: string;
}

const BpiScatterChart = ({
  rank,
  scatterPoints,
  axisDomain,
  rankColor,
  selectedCategories,
  user,
  userLoading,
  title,
  xLabel,
}: BpiScatterChartProps) => {
  const { t } = useTranslation();
  const resolvedXLabel = xLabel ?? `${rank}平均BPI`;
  const resolvedTitle = title ?? `${rank} 平均BPI vs ${t("scatter.myBpi")}`;
  const myBpiLabel = t("scatter.myBpi");
  return (
    <Flex asChild direction="col" gap={4}>
      <DashCard>
        <CardHeader
          title={resolvedTitle}
          description={
            <>
              {t("scatter.diagonalDescPre")}
              {resolvedXLabel}
              {t("scatter.diagonalDescMid")}
              {!user && t("scatter.loginToCompare")}
              {user && userLoading && t("arenaAnalysis.loading")}
              {user &&
                !userLoading &&
                scatterPoints.length === 0 &&
                t("scatter.noVersionData")}
            </>
          }
        />

        {scatterPoints.length > 0 ? (
          <Flex direction="col" gap={2}>
            <ResponsiveContainer width="100%" height={360}>
              <ScatterChart
                margin={{ top: 10, right: 20, bottom: 30, left: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                />
                <XAxis
                  dataKey="bpi"
                  type="number"
                  name={resolvedXLabel}
                  domain={axisDomain}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  label={{
                    value: resolvedXLabel,
                    position: "insideBottom",
                    offset: -15,
                    fontSize: 10,
                    fill: "#64748b",
                  }}
                />
                <YAxis
                  dataKey="userBpi"
                  type="number"
                  name={myBpiLabel}
                  domain={axisDomain}
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  label={{
                    value: myBpiLabel,
                    angle: -90,
                    position: "insideLeft",
                    offset: 15,
                    fontSize: 10,
                    fill: "#64748b",
                  }}
                />
                <ReferenceLine
                  segment={[
                    { x: axisDomain[0], y: axisDomain[0] },
                    { x: axisDomain[1], y: axisDomain[1] },
                  ]}
                  stroke="rgba(255,255,255,0.2)"
                  strokeDasharray="4 4"
                />
                <ReferenceLine x={0} stroke="rgba(255,255,255,0.1)" />
                <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
                <Tooltip
                  content={(props) => (
                    <ScatterTooltip
                      active={props.active}
                      payload={
                        props.payload as unknown as
                          | { payload: ScatterPoint }[]
                          | undefined
                      }
                      xLabel={resolvedXLabel}
                    />
                  )}
                />
                <Scatter
                  data={scatterPoints}
                  shape={(props: {
                    cx?: number;
                    cy?: number;
                    payload?: ScatterPoint;
                  }) => {
                    const entry = props.payload;
                    if (!entry || props.cx == null || props.cy == null)
                      return <g />;
                    const above = entry.userBpi >= entry.bpi;
                    const fill = above
                      ? entry.radarCategory
                        ? RADAR_COLORS[entry.radarCategory]
                        : rankColor
                      : "#ef4444";
                    return (
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={4}
                        fill={fill}
                        fillOpacity={above ? 0.85 : 0.55}
                        stroke="none"
                      />
                    );
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>

            <Flex
              wrap="wrap"
              align="center"
              gapX={4}
              gapY={1}
              textStyle="caption"
              tone="muted"
            >
              <Flex as="span" align="center" gap={1}>
                <Text
                  display="inline-block"
                  h={2}
                  w={2}
                  rounded="full"
                  bg="green-400"
                  opacity={80}
                />
                {t("scatter.aboveAvg")}
              </Flex>
              <Flex as="span" align="center" gap={1}>
                <Text
                  display="inline-block"
                  h={2}
                  w={2}
                  rounded="full"
                  bg="red-500"
                  opacity={60}
                />
                {t("scatter.belowAvg")}
              </Flex>
              {ALL_RADAR_CATEGORIES.filter((c) =>
                selectedCategories.has(c),
              ).map((c) => (
                <Flex as="span" key={c} align="center" gap={1}>
                  <Swatch
                    paint="data"
                    display="inline-block"
                    h={2}
                    w={2}
                    style={{ backgroundColor: RADAR_COLORS[c] }}
                  />
                  {c}
                </Flex>
              ))}
            </Flex>
          </Flex>
        ) : (
          <Flex
            h={40}
            align="center"
            justify="center"
            rounded="lg"
            border
            borderStyle="dashed"
            borderColor="bpim-border"
            textStyle="body"
            tone="muted"
          >
            {!user ? t("scatter.loginToCompareEmpty") : t("scatter.noData")}
          </Flex>
        )}
      </DashCard>
    </Flex>
  );
};

export default BpiScatterChart;
