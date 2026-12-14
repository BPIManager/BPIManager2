"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts";
import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import { formatDate, useCountUp } from "../utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePeriodPhrase } from "../usePeriodPhrase";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const styles = `
  @keyframes actFade { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes barGrowH { from{width:0} to{width:var(--w)} }
`;

interface Props {
  sectionRef: React.RefObject<HTMLDivElement>;
  granularity: "month" | "year" | "version";
  inView: boolean;
  activity: MonthlyReviewData["activity"];
  dowData: { label: string; count: number }[];
  hourData: { label: string; count: number }[];
  maxDow: number;
  tooltipStyle: React.CSSProperties;
  hasNoKeyScratchData: boolean;
  primaryColor: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formatHourLabel: (...args: any[]) => React.ReactNode;
}

const AnimatedStat = ({
  value,
  active,
  delay,
  className,
  style,
}: {
  value: number;
  active: boolean;
  delay: number;
  className: string;
  style: React.CSSProperties;
}) => {
  const ref = useCountUp(value, active, delay);
  return (
    <Text
      variant="inherit"
      as="span"
      ref={ref}
      className={className}
      style={style}
    >
      0
    </Text>
  );
};

const ActivitySectionUI = ({
  sectionRef,
  granularity,
  inView,
  activity,
  dowData,
  hourData,
  maxDow,
  tooltipStyle,
  hasNoKeyScratchData,
  primaryColor,
  formatHourLabel,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const period = usePeriodPhrase(granularity);
  const {
    totalKeys,
    totalScratches,
    playDays,
    updatedSongs,
    bestDays,
    towerRanking,
  } = activity;

  const bestDowIdx = dowData.reduce(
    (best, d, i) => (d.count > dowData[best].count ? i : best),
    0,
  );
  const isMonth = granularity === "month";
  const bestDowLabel = dowData[bestDowIdx]?.label ?? "";
  const summaryParts: string[] = [
    tFormat("monthlyReview.activity.summaryPlayed", {
      days: playDays,
      songs: updatedSongs,
    }),
    tFormat("monthlyReview.activity.summaryBestDow", {
      day: isMonth ? `${bestDowLabel}曜` : bestDowLabel,
    }),
  ];
  if (towerRanking) {
    summaryParts.push(
      tFormat("monthlyReview.activity.summaryKeysRank", {
        rank: towerRanking.keysRank,
        total: towerRanking.totalUsers,
      }),
    );
  }
  const summary = summaryParts.join(" ");

  return (
    <>
      <style>{styles}</style>
      <Stack asChild align="center" justify="center">
        <section
          ref={sectionRef}
          className="relative min-h-screen w-full px-5 py-24"
        >
          <Text
            style={{
              fontSize: "clamp(1.25rem, 4vw, 2rem)",
              color: "rgba(255,255,255,0.5)",
              animation: inView ? "actFade 0.6s ease-out both" : "none",
            }}
            as="h2"
            variant="inherit"
            marginBottom="6xl"
            align="center"
            weight="black"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.activity.sectionTitle")}
          </Text>

          <Text
            style={{
              color: "rgba(255,255,255,0.25)",
              animation: inView ? "radarFade 0.6s ease-out 0.1s both" : "none",
            }}
            variant="inherit"
            as="p"
            size="xs"
            align="center"
            marginBottom="4xl"
          >
            {summary}
          </Text>

          <div
            className="w-full max-w-3xl rounded-3xl px-6 py-8 sm:px-10"
            style={{
              background: "rgba(8,8,14,0.55)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.07)",
              animation: inView ? "actFade 0.6s ease-out 0.1s both" : "none",
            }}
          >
            {hasNoKeyScratchData ? (
              <Stack
                style={{
                  animation: inView
                    ? "actFade 0.6s ease-out 0.2s both"
                    : "none",
                }}
                gap="lg"
                align="center"
                paddingY="3xl"
                textAlign="center"
              >
                <div
                  className="rounded-2xl px-6 py-5"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <Text
                    style={{
                      color: "rgba(255,255,255,0.45)",
                      fontSize: "0.875rem",
                    }}
                    variant="inherit"
                    as="p"
                    weight="bold"
                    marginBottom="xs"
                  >
                    {t("monthlyReview.activity.noKeyScratchTitle")}
                  </Text>
                  <p
                    style={{
                      color: "rgba(255,255,255,0.25)",
                      fontSize: "0.75rem",
                      lineHeight: 1.6,
                    }}
                  >
                    {t("monthlyReview.activity.noKeyScratchDesc")}
                  </p>
                </div>
              </Stack>
            ) : (
              <Stack gap="2xl">
                {[
                  {
                    label: t("monthlyReview.activity.keys"),
                    value: totalKeys,
                    delay: 0.2,
                    accent: "#38bdf8",
                    rank: towerRanking?.keysRank,
                  },
                  {
                    label: t("monthlyReview.activity.scratches"),
                    value: totalScratches,
                    delay: 0.35,
                    accent: "#a78bfa",
                    rank: towerRanking?.scratchRank,
                  },
                ].map(({ label, value, delay, accent, rank }) => (
                  <Stack key={label} gap="sm">
                    <Inline gap="none" align="center" justify="between">
                      <Text
                        style={{ color: "rgba(255,255,255,0.3)" }}
                        as="p"
                        variant="inherit"
                        size="10px"
                        weight="bold"
                        tracking="display-widest"
                        transform="uppercase"
                      >
                        {label}
                      </Text>
                      {rank != null && towerRanking && (
                        <Text
                          paddingX="md"
                          paddingY="micro"
                          className="rounded-full"
                          style={{
                            background: `${accent}18`,
                            color: accent,
                            border: `1px solid ${accent}44`,
                          }}
                          variant="inherit"
                          size="10px"
                          weight="bold"
                          tabular
                        >
                          {tFormat("monthlyReview.activity.rankOf", {
                            rank: String(rank),
                            total: String(towerRanking.totalUsers),
                          })}
                        </Text>
                      )}
                    </Inline>
                    <AnimatedStat
                      value={value}
                      active={inView}
                      delay={delay}
                      className="font-black tabular-nums leading-none"
                      style={{
                        fontSize: "clamp(2.5rem, 8vw, 5rem)",
                        color: accent,
                        textShadow: `0 0 40px ${accent}44`,
                      }}
                    />
                    <div
                      className="h-0.5 w-full overflow-hidden rounded-full"
                      style={{ background: "rgba(255,255,255,0.05)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={
                          {
                            "--w": `${Math.min((value / Math.max(totalKeys, totalScratches, 1)) * 100, 100)}%`,
                            background: `linear-gradient(to right, ${accent}77, ${accent})`,
                            animation: inView
                              ? `barGrowH 1s ease-out 0.4s both`
                              : "none",
                          } as React.CSSProperties
                        }
                      />
                    </div>
                  </Stack>
                ))}
              </Stack>
            )}

            <Inline
              borderSide="top"
              paddingTop="3xl"
              style={{ borderColor: "rgba(255,255,255,0.07)" }}
              gap="none"
              align="center"
              justify="around"
              marginTop="3xl"
            >
              {[
                {
                  label: t("monthlyReview.activity.playDays"),
                  delay: 0.5,
                  value: playDays,
                },
                {
                  label: t("monthlyReview.activity.updatedSongs"),
                  delay: 0.6,
                  value: updatedSongs,
                },
              ].map(({ label, delay, value }) => (
                <Stack key={label} gap="xs" align="center">
                  <AnimatedStat
                    value={value}
                    active={inView}
                    delay={delay}
                    className="font-black tabular-nums"
                    style={{
                      fontSize: "clamp(1.8rem, 5vw, 3rem)",
                      color: "rgba(255,255,255,0.85)",
                    }}
                  />
                  <Text
                    style={{ color: "rgba(255,255,255,0.3)" }}
                    variant="inherit"
                    size="10px"
                    tracking="widest"
                  >
                    {label}
                  </Text>
                </Stack>
              ))}
            </Inline>

            {bestDays && (
              <div
                className="mt-6 border-t pt-6"
                style={{
                  borderColor: "rgba(255,255,255,0.07)",
                  animation: inView
                    ? "actFade 0.6s ease-out 0.45s both"
                    : "none",
                }}
              >
                <Text
                  style={{ color: "rgba(255,255,255,0.3)" }}
                  as="p"
                  variant="inherit"
                  marginBottom="xl"
                  size="10px"
                  weight="bold"
                  tracking="display-widest"
                  transform="uppercase"
                >
                  {tFormat("monthlyReview.activity.bestDaysTitle", { period })}
                </Text>
                <Inline gap="md" align="stretch">
                  {[
                    {
                      label: t("monthlyReview.activity.bestGrowthDay"),
                      date: bestDays.bestGrowthDay?.date ?? null,
                      sub: bestDays.bestGrowthDay
                        ? `+${bestDays.bestGrowthDay.bpiDiff.toFixed(2)} BPI`
                        : null,
                      accent: "#34d399",
                    },
                    {
                      label: t("monthlyReview.activity.bestKeysDay"),
                      date: bestDays.bestKeysDay?.date ?? null,
                      sub: bestDays.bestKeysDay
                        ? tFormat("monthlyReview.activity.keysCount", {
                            count:
                              bestDays.bestKeysDay.keyCount.toLocaleString(),
                          })
                        : null,
                      accent: "#38bdf8",
                    },
                    {
                      label: t("monthlyReview.activity.bestScratchDay"),
                      date: bestDays.bestScratchDay?.date ?? null,
                      sub: bestDays.bestScratchDay
                        ? tFormat("monthlyReview.activity.scratchCount", {
                            count:
                              bestDays.bestScratchDay.scratchCount.toLocaleString(),
                          })
                        : null,
                      accent: "#a78bfa",
                    },
                  ].map(({ label, date, sub, accent }) => (
                    <Stack
                      key={label}
                      style={{
                        background: `${accent}0a`,
                        border: `1px solid ${accent}22`,
                      }}
                      gap="sm"
                      align="center"
                      grow
                      radius="card"
                      paddingX="md"
                      paddingY="lg"
                    >
                      <Text
                        style={{ color: `${accent}99` }}
                        variant="inherit"
                        size="9px"
                        weight="bold"
                        align="center"
                        tracking="widest"
                      >
                        {label}
                      </Text>
                      {date ? (
                        <>
                          <Text
                            style={{ color: "rgba(255,255,255,0.85)" }}
                            variant="inherit"
                            size="base"
                            weight="black"
                            tabular
                          >
                            {formatDate(date)}
                          </Text>
                          <Text
                            style={{ color: accent }}
                            variant="inherit"
                            size="10px"
                            weight="bold"
                          >
                            {sub}
                          </Text>
                        </>
                      ) : (
                        <Text
                          style={{ color: "rgba(255,255,255,0.2)" }}
                          variant="inherit"
                          size="sm"
                        >
                          —
                        </Text>
                      )}
                    </Stack>
                  ))}
                </Inline>
              </div>
            )}

            <div
              className="mt-8 border-t pt-6"
              style={{
                borderColor: "rgba(255,255,255,0.07)",
                animation: inView ? "actFade 0.6s ease-out 0.5s both" : "none",
              }}
            >
              <Text
                style={{ color: "rgba(255,255,255,0.3)" }}
                as="p"
                variant="inherit"
                marginBottom="lg"
                size="10px"
                weight="bold"
                tracking="display-widest"
                transform="uppercase"
              >
                {t("monthlyReview.activity.byDayOfWeek")}
              </Text>
              <Inline style={{ height: 164 }} gap="sm" align="end">
                {dowData.map((d, i) => {
                  const pct = d.count / maxDow;
                  const isSat = i === 5;
                  const isSun = i === 6;
                  const barColor = isSat
                    ? "#38bdf8"
                    : isSun
                      ? "#f87171"
                      : primaryColor;
                  return (
                    <Stack key={d.label} gap="xs" align="center" grow>
                      <Stack
                        style={{ height: 128 }}
                        gap="none"
                        justify="end"
                        fullWidth
                      >
                        <div
                          className="w-full rounded-t-sm"
                          style={{
                            height: `${Math.max(pct * 100, d.count > 0 ? 8 : 0)}%`,
                            background: barColor,
                            opacity: 0.75,
                            transition: "height 0.8s ease-out",
                          }}
                        />
                      </Stack>
                      <Text
                        style={{
                          color: isSun
                            ? "#f87171"
                            : isSat
                              ? "#38bdf8"
                              : "rgba(255,255,255,0.35)",
                        }}
                        variant="inherit"
                        size="9px"
                      >
                        {d.label}
                      </Text>
                    </Stack>
                  );
                })}
              </Inline>
            </div>

            <div
              className="mt-6 border-t pt-6"
              style={{
                borderColor: "rgba(255,255,255,0.07)",
                animation: inView ? "actFade 0.6s ease-out 0.65s both" : "none",
              }}
            >
              <Text
                style={{ color: "rgba(255,255,255,0.3)" }}
                as="p"
                variant="inherit"
                marginBottom="lg"
                size="10px"
                weight="bold"
                tracking="display-widest"
                transform="uppercase"
              >
                {t("monthlyReview.activity.byHour")}
              </Text>
              <ResponsiveContainer width="100%" height={128}>
                <BarChart
                  data={hourData}
                  margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
                  barCategoryGap="15%"
                >
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: "rgba(255,255,255,0.3)" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      ["0", "6", "12", "18", "23"].includes(v) ? v : ""
                    }
                    interval={0}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    wrapperStyle={{ zIndex: 50 }}
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    formatter={(v) =>
                      [String(v), t("monthlyReview.updatedSongsUnit")] as [
                        string,
                        string,
                      ]
                    }
                    labelFormatter={formatHourLabel}
                  />
                  <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                    {hourData.map((d, i) => {
                      const h = d.label === "" ? i : Number(d.label);
                      const color =
                        h < 6
                          ? "#6366f1"
                          : h < 12
                            ? "#f59e0b"
                            : h < 18
                              ? "#34d399"
                              : "#a78bfa";
                      return <Cell key={i} fill={color} fillOpacity={0.75} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </Stack>
    </>
  );
};

export default ActivitySectionUI;
