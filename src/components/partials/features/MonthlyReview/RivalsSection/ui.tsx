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
    <div className="flex flex-col items-center gap-3 px-5 pb-24 text-center">
      <div
        className="w-full max-w-md rounded-2xl px-8 py-8"
        style={{
          background: "rgba(8,8,14,0.55)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <p
          className="mb-2 font-bold"
          style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.9rem" }}
        >
          {t("monthlyReview.rivals.noRivalsTitle")}
        </p>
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
    </div>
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
        <div className="flex min-h-[30vh] w-full flex-col items-center justify-end pb-8 pt-24">
          <h2
            className="text-center font-black tracking-[0.2em] uppercase"
            style={{
              fontSize: "clamp(1.25rem, 4vw, 2rem)",
              color: "rgba(255,255,255,0.5)",
              animation: inView ? "titleIn 0.8s ease-out both" : "none",
            }}
          >
            {t("monthlyReview.rivals.sectionTitle")}
          </h2>
          {!isEmpty && rivals.length > 0 && (
            <p
              className="mt-8 max-w-lg text-center text-sm leading-relaxed"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              {rivalsSummary}
            </p>
          )}
        </div>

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
          <div className="flex w-full flex-col items-center px-6 py-10">
            <SectionCard
              className="max-w-2xl flex flex-col gap-8"
              style={{
                animation: inView ? "rivalIn 0.5s ease-out 0.1s both" : "none",
              }}
            >
              {ranking && (
                <div>
                  <p
                    className="mb-4 text-xs font-bold tracking-[0.3em] uppercase"
                    style={{ color: "rgba(255,255,255,0.4)" }}
                  >
                    {t("monthlyReview.rivals.growthRanking")}
                  </p>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4">
                {rivals.slice(0, visible).map((rival, i) => (
                  <RivalCard
                    key={rival.userId}
                    rival={rival}
                    index={i}
                    inView={inView}
                  />
                ))}

                {visible < rivals.length && (
                  <button
                    onClick={() => setVisible((v) => v + PAGE)}
                    className="flex items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold transition-colors"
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
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    {t("monthlyReview.seeMore")} ({rivals.length - visible})
                  </button>
                )}
              </div>
            </SectionCard>
          </div>
        )}
      </section>
    </>
  );
};

export default RivalsSectionUI;
