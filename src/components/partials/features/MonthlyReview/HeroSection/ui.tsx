"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePeriodPhrase } from "../usePeriodPhrase";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const styles = `
  @keyframes heroFade  { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }
  @keyframes lineGrow  { from { transform:scaleX(0) } to { transform:scaleX(1) } }
  @keyframes numPop    { 0%{opacity:0;transform:scale(0.7)} 70%{transform:scale(1.04)} 100%{opacity:1;transform:scale(1)} }
`;

interface Props {
  bpi: MonthlyReviewData["bpi"];
  granularity: "month" | "year" | "version";
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  accent: string;
  isPositive: boolean;
  chartData: { d: string; v: number }[];
  spanRef: React.RefObject<HTMLSpanElement | null>;
}

const HeroSectionUI = ({
  bpi,
  granularity,
  inView,
  sectionRef,
  accent,
  isPositive,
  chartData,
  spanRef,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const period = usePeriodPhrase(granularity);
  const isVersionMode = granularity === "version";
  const compareLabel = bpi.compareVersion
    ? bpi.compareVersion === "INF"
      ? "INF"
      : `IIDX${bpi.compareVersion}`
    : null;
  return (
    <>
      <style>{styles}</style>
      <Stack asChild align="center" justify="center">
        <section
          ref={sectionRef}
          className="relative min-h-screen w-full overflow-hidden px-6"
        >
          <Text
            style={{
              fontSize: "clamp(1.25rem, 4vw, 2rem)",
              color: "rgba(255,255,255,0.5)",
            }}
            as="h2"
            variant="inherit"
            marginBottom="5xl"
            weight="black"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.bpi.sectionTitle")}
          </Text>
          <Stack
            position="relative"
            zIndex="10"
            style={{
              animation: inView ? "heroFade 0.6s ease-out both" : "none",
            }}
            gap="none"
            align="center"
            maxWidth="xl"
            textAlign="center"
          >
            <Text
              ref={spanRef}
              style={{
                fontSize: "clamp(5rem, 20vw, 14rem)",
                color: accent,
                textShadow: `0 0 80px ${accent}66, 0 0 160px ${accent}33`,
                animation: inView ? "numPop 0.8s ease-out 0.2s both" : "none",
              }}
              variant="inherit"
              weight="black"
              leading="none"
              tabular
            >
              {!isVersionMode && isPositive ? "+" : ""}
              {(0).toFixed(2)}
            </Text>

            <div
              className="my-8 h-px w-full origin-left"
              style={{
                background: `linear-gradient(to right, transparent, ${accent}88, transparent)`,
                animation: inView ? "lineGrow 0.8s ease-out 0.5s both" : "none",
              }}
            />

            <Inline
              textFamily="mono"
              style={{
                color: "rgba(255,255,255,0.45)",
                fontSize: "clamp(1rem, 3vw, 1.5rem)",
                animation: inView
                  ? "heroFade 0.6s ease-out 0.65s both"
                  : "none",
              }}
              gap="2xl"
              align="center"
            >
              <span>{bpi.start.toFixed(2)}</span>
              <span style={{ color: "rgba(255,255,255,0.2)" }}>──────►</span>
              <span style={{ color: "rgba(255,255,255,0.85)" }}>
                {bpi.end.toFixed(2)}
              </span>
            </Inline>

            <Text
              style={{
                color: "rgba(255,255,255,0.35)",
                animation: inView ? "heroFade 0.6s ease-out 1.2s both" : "none",
              }}
              variant="inherit"
              as="p"
              size="sm"
              leading="relaxed"
              marginTop="4xl"
            >
              {isVersionMode && compareLabel
                ? bpi.diff > 0
                  ? tFormat("monthlyReview.bpi.versionGrowthText", {
                      compareLabel,
                      start: bpi.start.toFixed(2),
                      end: bpi.end.toFixed(2),
                      diff: bpi.diff.toFixed(2),
                    })
                  : bpi.diff < 0
                    ? tFormat("monthlyReview.bpi.versionDropText", {
                        compareLabel,
                        start: bpi.start.toFixed(2),
                        end: bpi.end.toFixed(2),
                      })
                    : tFormat("monthlyReview.bpi.versionNoChange", {
                        compareLabel,
                      })
                : bpi.diff > 0
                  ? tFormat("monthlyReview.bpi.growthText", {
                      period,
                      start: bpi.start.toFixed(2),
                      end: bpi.end.toFixed(2),
                      diff: bpi.diff.toFixed(2),
                    })
                  : bpi.diff < 0
                    ? tFormat("monthlyReview.bpi.dropText", {
                        period,
                        start: bpi.start.toFixed(2),
                        end: bpi.end.toFixed(2),
                      })
                    : tFormat("monthlyReview.bpi.noChange", { period })}
            </Text>
          </Stack>

          {chartData.length > 1 && (
            <div
              className="absolute bottom-0 w-full"
              style={{
                height: "32vh",
                animation: inView ? "heroFade 1s ease-out 0.9s both" : "none",
              }}
            >
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(to bottom, transparent 0%, rgba(8,8,14,0.7) 30%, rgba(8,8,14,0.92) 100%)`,
                }}
              />
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 36, right: 64, bottom: 24, left: 64 }}
                >
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="d"
                    tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis domain={["auto", "auto"]} hide />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(8,8,14,0.92)",
                      border: `1px solid ${accent}55`,
                      borderRadius: 8,
                      fontSize: 12,
                      color: "#fff",
                    }}
                    formatter={(v) =>
                      [
                        typeof v === "number" ? v.toFixed(2) : String(v),
                        "BPI",
                      ] as [string, string]
                    }
                    cursor={{ stroke: `${accent}55`, strokeWidth: 1 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={accent}
                    strokeWidth={2.5}
                    fill="url(#areaGrad)"
                    dot={(dotProps: Record<string, unknown>) => {
                      const { cx, cy, index } = dotProps as {
                        cx: number;
                        cy: number;
                        index: number;
                      };
                      const total = chartData.length;
                      const isFirst = index === 0;
                      const isLast = index === total - 1;
                      if (!isFirst && !isLast) return <g key={index} />;
                      const value = isFirst
                        ? chartData[0].v
                        : chartData[total - 1].v;
                      const label = value.toFixed(2);
                      const W = 56;
                      const H = 22;
                      const rx = cx - W / 2;
                      const ry = cy - H - 8;
                      return (
                        <g key={index}>
                          <rect
                            x={rx}
                            y={ry}
                            width={W}
                            height={H}
                            rx={5}
                            fill="rgba(8,8,14,0.88)"
                            stroke={`${accent}66`}
                            strokeWidth={1}
                          />
                          <text
                            x={rx + W / 2}
                            y={ry + H / 2 + 4}
                            textAnchor="middle"
                            fill={accent}
                            fontSize={11}
                            fontWeight="bold"
                            fontFamily="monospace"
                          >
                            {label}
                          </text>
                          <line
                            x1={cx}
                            y1={ry + H}
                            x2={cx}
                            y2={cy - 4}
                            stroke={`${accent}44`}
                            strokeWidth={1}
                            strokeDasharray="2 2"
                          />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={4}
                            fill={accent}
                            stroke="rgba(8,8,14,0.9)"
                            strokeWidth={2}
                          />
                        </g>
                      );
                    }}
                    activeDot={{
                      r: 5,
                      fill: accent,
                      stroke: "rgba(8,8,14,0.8)",
                      strokeWidth: 2,
                    }}
                    isAnimationActive
                    animationDuration={1400}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          <Stack
            position="absolute"
            bottom="8"
            style={{
              color: "rgba(255,255,255,0.2)",
              animation: inView ? "heroFade 1s ease-out 1.5s both" : "none",
            }}
            gap="xs"
            align="center"
          >
            {chartData.length <= 1 && (
              <>
                <div
                  className="h-8 w-px"
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent, rgba(255,255,255,0.3))",
                  }}
                />
              </>
            )}
          </Stack>
        </section>
      </Stack>
    </>
  );
};

export default HeroSectionUI;
