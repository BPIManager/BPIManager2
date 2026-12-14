"use client";

import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Trophy, TrendingUp } from "lucide-react";
import { SectionCard } from "../SectionCard";
import CompareVersionConfig from "../CompareVersionConfig";
import { styles } from "./_shared";
import { BpiRankedList } from "./BpiRankedList";
import { ImprovedRankedList } from "./ImprovedRankedList";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  topSongs: MonthlyReviewData["topSongs"];
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  summary: string;
  currentVersion: string | undefined;
  isComparing: boolean;
  onCompareVersionChange?: (version: string) => void;
  excludeNewPlays?: boolean;
  onExcludeNewPlaysChange?: (excludeNewPlays: boolean) => void;
}

const TopSongsSectionUI = ({
  topSongs,
  inView,
  sectionRef,
  summary,
  currentVersion,
  isComparing,
  onCompareVersionChange,
  excludeNewPlays,
  onExcludeNewPlaysChange,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const { topBpiSongs, topImprovedSongs, compareVersion } = topSongs;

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
              animation: inView ? "titleIn 0.8s ease-out both" : "none",
            }}
            as="h2"
            variant="inherit"
            marginBottom="6xl"
            align="center"
            weight="black"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.topSongs.sectionTitle")}
          </Text>

          <SectionCard
            className="max-w-4xl"
            style={{
              animation: inView ? "rowIn 0.6s ease-out 0.1s both" : "none",
            }}
          >
            <Stack gap="5xl" rowAt="sm" smGap="4xl">
              <BpiRankedList
                title={t("monthlyReview.topSongs.highestBpi")}
                icon={<Trophy className="h-4 w-4" />}
                accent="#f59e0b"
                songs={topBpiSongs}
                inView={inView}
                colDelay={0.1}
              />
              <div
                className="hidden w-px sm:block"
                style={{ background: "rgba(255,255,255,0.07)" }}
              />
              <ImprovedRankedList
                title={t("monthlyReview.topSongs.mostImproved")}
                icon={<TrendingUp className="h-4 w-4" />}
                accent="#34d399"
                songs={topImprovedSongs}
                inView={inView}
                colDelay={0.2}
                isComparing={isComparing}
                configSlot={
                  (compareVersion && onCompareVersionChange) ||
                  onExcludeNewPlaysChange ? (
                    <CompareVersionConfig
                      currentVersion={currentVersion}
                      compareVersion={compareVersion ?? undefined}
                      onChange={onCompareVersionChange}
                      excludeNewPlays={excludeNewPlays}
                      onExcludeNewPlaysChange={onExcludeNewPlaysChange}
                    />
                  ) : undefined
                }
                emptyMessage={
                  compareVersion
                    ? tFormat("monthlyReview.topSongs.noComparisonData", {
                        compareLabel:
                          compareVersion === "INF"
                            ? "INF"
                            : `IIDX${compareVersion}`,
                      })
                    : undefined
                }
              />
            </Stack>

            {summary && (
              <Text
                style={{
                  color: "rgba(255,255,255,0.35)",
                  animation: inView ? "rowIn 0.6s ease-out 0.5s both" : "none",
                }}
                variant="inherit"
                as="p"
                size="sm"
                align="center"
                leading="relaxed"
                marginTop="5xl"
              >
                {summary}
              </Text>
            )}
          </SectionCard>
        </section>
      </Stack>
    </>
  );
};

export default TopSongsSectionUI;
