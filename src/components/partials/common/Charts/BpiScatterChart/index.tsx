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
import { cn } from "@/lib/utils";
import type { RadarCategory } from "@/types/stats/radar";
import type { ScatterPoint } from "@/hooks/metrics/useArenaAnalysis";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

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
    <div className="rounded-lg border border-bpim-border bg-bpim-bg px-3 py-2 text-xs shadow-xl">
      <Text variant="inherit" as="p" weight="bold" color="text">
        {d.title}
      </Text>
      <Text variant="inherit" as="p" color="muted">
        {d.difficulty}
      </Text>
      <Text variant="inherit" as="p" color="muted" family="mono" marginTop="xs">
        {xLabel}:{" "}
        <Text variant="inherit" color="text">
          {d.bpi.toFixed(2)}
        </Text>
      </Text>
      <Text variant="inherit" as="p" color="muted" family="mono">
        {t("scatter.myBpi")}:{" "}
        <Text variant="inherit" color="primary">
          {d.userBpi.toFixed(2)}
        </Text>
      </Text>
      <Text
        as="p"
        variant="inherit"
        family="mono"
        weight="bold"
        color={diff >= 0 ? "green-400" : "red-400"}
      >
        {t("scatter.diff")}: {diff >= 0 ? "+" : ""}
        {diff.toFixed(2)}
      </Text>
    </div>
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
    <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
      <Text
        variant="inherit"
        as="h3"
        size="10px"
        weight="black"
        color="muted"
        tracking="widest"
        transform="uppercase"
        marginBottom="xs"
      >
        {resolvedTitle}
      </Text>
      <Text as="p" variant="caption" marginBottom="xl">
        {t("scatter.diagonalDescPre")}
        {resolvedXLabel}
        {t("scatter.diagonalDescMid")}
        {!user && t("scatter.loginToCompare")}
        {user && userLoading && t("arenaAnalysis.loading")}
        {user &&
          !userLoading &&
          scatterPoints.length === 0 &&
          t("scatter.noVersionData")}
      </Text>

      {scatterPoints.length > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={360}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 10 }}>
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
                        { payload: ScatterPoint }[] | undefined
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

          <Inline asChild wrap align="center" gapX="xl" gapY="xs">
            <Text as="div" variant="caption" marginTop="md">
              <Inline asChild gap="xs" align="center">
                <span>
                  <Text
                    as="span"
                    variant="inherit"
                    display="inline-block"
                    opacity={80}
                    className="h-2 w-2 rounded-full bg-green-400"
                  />
                  {t("scatter.aboveAvg")}
                </span>
              </Inline>
              <Inline asChild gap="xs" align="center">
                <span>
                  <Text
                    as="span"
                    variant="inherit"
                    display="inline-block"
                    opacity={60}
                    className="h-2 w-2 rounded-full bg-red-500"
                  />
                  {t("scatter.belowAvg")}
                </span>
              </Inline>
              {ALL_RADAR_CATEGORIES.filter((c) =>
                selectedCategories.has(c),
              ).map((c) => (
                <Inline key={c} asChild gap="xs" align="center">
                  <span key={c}>
                    <Text
                      variant="inherit"
                      as="span"
                      display="inline-block"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: RADAR_COLORS[c] }}
                    />
                    {c}
                  </span>
                </Inline>
              ))}
            </Text>
          </Inline>
        </>
      ) : (
        <Inline
          asChild
          align="center"
          justify="center"
          radius="lg"
          border="default"
        >
          <Text className="h-40 border-dashed" as="div" variant="supporting">
            {!user ? t("scatter.loginToCompareEmpty") : t("scatter.noData")}
          </Text>
        </Inline>
      )}
    </div>
  );
};

export default BpiScatterChart;
