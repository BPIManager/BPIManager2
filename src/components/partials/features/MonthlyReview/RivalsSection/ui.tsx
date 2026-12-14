"use client";

import { useState } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ChevronDown } from "lucide-react";
import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import { SectionCard } from "../SectionCard";
import { usePeriodPhrase } from "../usePeriodPhrase";
import { styles, PAGE } from "./constants";
import GrowthRankList from "./GrowthRankList";
import RivalCard from "./RivalCard";
import RivalsGrowthChartSection from "./RivalsGrowthChartSection";
import { Stack, Grid } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

interface RivalsSectionData {
  rivals: MonthlyReviewData["rivals"];
  ranking: MonthlyReviewData["rivalsGrowthRanking"];
  timeline: MonthlyReviewData["rivalsGrowthTimeline"];
}

interface RivalsSectionChart {
  hasChart: boolean;
  hiddenKeys: Set<string>;
  onToggleKey: (uid: string) => void;
}

interface RivalsSectionRankSummary {
  viewerAbsRank: number;
  viewerRateRank: number;
  totalParticipants: number;
}

interface Props {
  data: RivalsSectionData;
  chart: RivalsSectionChart;
  rankSummary: RivalsSectionRankSummary;
  granularity: "month" | "year" | "version";
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  isEmpty: boolean;
}

const EmptyRivalsState = () => {
  const { t } = useTranslation();
  return (
    <Stack
      paddingBottom="10xl"
      gap="lg"
      align="center"
      paddingX="2xl"
      textAlign="center"
    >
      <div
        className="w-full max-w-md rounded-2xl px-8 py-8"
        style={{
          background: "rgba(8,8,14,0.55)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <Text
          style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9rem" }}
          variant="inherit"
          as="p"
          weight="bold"
          marginBottom="md"
        >
          {t("monthlyReview.rivals.noRivalsTitle")}
        </Text>
        <p
          style={{
            color: "rgba(255,255,255,0.25)",
            fontSize: "0.8rem",
            lineHeight: 1.65,
          }}
        >
          {t("monthlyReview.rivals.noRivalsDesc")}
        </p>
      </div>
    </Stack>
  );
};

const RivalsSectionUI = ({
  data,
  chart,
  rankSummary,
  granularity,
  inView,
  sectionRef,
  isEmpty,
}: Props) => {
  const { rivals, ranking, timeline } = data;
  const { hasChart, hiddenKeys, onToggleKey } = chart;
  const { viewerAbsRank, viewerRateRank, totalParticipants } = rankSummary;
  const [visible, setVisible] = useState(PAGE);
  const { t, tFormat } = useTranslation();
  const period = usePeriodPhrase(granularity);

  const totalWins = rivals.reduce((sum, r) => sum + r.newWins, 0);
  const totalLosses = rivals.reduce((sum, r) => sum + r.newLosses, 0);
  const summaryParts: string[] = [];
  if (totalWins > 0)
    summaryParts.push(
      tFormat("monthlyReview.rivals.summaryWins", { count: String(totalWins) }),
    );
  if (totalLosses > 0)
    summaryParts.push(
      tFormat("monthlyReview.rivals.summaryLosses", {
        count: String(totalLosses),
      }),
    );
  if (summaryParts.length === 0)
    summaryParts.push(
      tFormat("monthlyReview.rivals.summaryNoChange", { period }),
    );
  const rivalsSummary = summaryParts.join(" ");

  return (
    <>
      <style>{styles}</style>
      <section ref={sectionRef} className="relative w-full">
        <Stack
          minHeight="30vh"
          paddingBottom="4xl"
          paddingTop="10xl"
          gap="none"
          align="center"
          justify="end"
          fullWidth
        >
          <Text
            style={{
              fontSize: "clamp(1.25rem, 4vw, 2rem)",
              color: "rgba(255,255,255,0.5)",
              animation: inView ? "titleIn 0.8s ease-out both" : "none",
            }}
            as="h2"
            variant="inherit"
            align="center"
            weight="black"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.rivals.sectionTitle")}
          </Text>
          {!isEmpty && rivals.length > 0 && (
            <Text
              maxWidth="lg"
              style={{ color: "rgba(255,255,255,0.35)" }}
              variant="inherit"
              as="p"
              size="sm"
              align="center"
              leading="relaxed"
              marginTop="4xl"
            >
              {rivalsSummary}
            </Text>
          )}
        </Stack>

        {isEmpty && <EmptyRivalsState />}

        {!isEmpty && hasChart && (
          <RivalsGrowthChartSection
            ranking={ranking}
            timeline={timeline!}
            hiddenKeys={hiddenKeys}
            onToggleKey={onToggleKey}
            viewerAbsRank={viewerAbsRank}
            viewerRateRank={viewerRateRank}
            totalParticipants={totalParticipants}
            granularity={granularity}
            inView={inView}
          />
        )}

        {!isEmpty && (
          <Stack
            gap="none"
            align="center"
            fullWidth
            paddingX="3xl"
            paddingY="5xl"
          >
            <SectionCard
              className="max-w-2xl flex flex-col gap-8"
              style={{
                animation: inView ? "rivalIn 0.5s ease-out 0.1s both" : "none",
              }}
            >
              {ranking && (
                <div>
                  <Text
                    style={{ color: "rgba(255,255,255,0.4)" }}
                    as="p"
                    variant="inherit"
                    marginBottom="xl"
                    size="xs"
                    weight="bold"
                    tracking="display-widest"
                    transform="uppercase"
                  >
                    {t("monthlyReview.rivals.growthRanking")}
                  </Text>
                  <Grid gap="2xl" columns={1} smColumns={2}>
                    <GrowthRankList
                      title={t(
                        granularity === "version"
                          ? "monthlyReview.rivals.growthAbsTitleVersion"
                          : "monthlyReview.rivals.growthAbsTitle",
                      )}
                      entries={ranking.byAbsGrowth}
                      valueKey="bpiGrowth"
                      formatValue={(e) =>
                        e.bpiGrowth == null
                          ? "-"
                          : `${e.bpiGrowth >= 0 ? "+" : ""}${e.bpiGrowth.toFixed(2)}`
                      }
                    />
                    {ranking.byGrowthRate.length > 0 && (
                      <GrowthRankList
                        title={t(
                          granularity === "version"
                            ? "monthlyReview.rivals.growthRateTitleVersion"
                            : "monthlyReview.rivals.growthRateTitle",
                        )}
                        entries={ranking.byGrowthRate}
                        valueKey="growthRate"
                        formatValue={(e) =>
                          e.growthRate == null
                            ? "-"
                            : `${e.growthRate >= 0 ? "+" : ""}${e.growthRate.toFixed(1)}%`
                        }
                      />
                    )}
                  </Grid>
                </div>
              )}

              <Stack gap="xl">
                {rivals.slice(0, visible).map((rival, i) => (
                  <RivalCard
                    key={rival.userId}
                    rival={rival}
                    index={i}
                    inView={inView}
                  />
                ))}

                {visible < rivals.length && (
                  <Button
                    variant="unstyled"
                    onClick={() => setVisible((v) => v + PAGE)}
                    textSize="xs"
                    transition="colors"
                    display="flex"
                    align="center"
                    justify="center"
                    gap="sm"
                    paddingY="lg"
                    style={{
                      color: "rgba(255,255,255,0.35)",
                      border: "1px dashed rgba(255,255,255,0.12)",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background =
                        "rgba(255,255,255,0.04)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                    weight="bold"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    {t("monthlyReview.seeMore")} ({rivals.length - visible})
                  </Button>
                )}
              </Stack>
            </SectionCard>
          </Stack>
        )}
      </section>
    </>
  );
};

export default RivalsSectionUI;
