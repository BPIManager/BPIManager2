"use client";

import { useTranslation } from "@/hooks/common/useTranslation";
import type { RadarGrowthEntry } from "@/types/stats/monthlyReview";
import { SectionCard } from "../SectionCard";
import { usePeriodPhrase } from "../usePeriodPhrase";
import CompareVersionConfig from "../CompareVersionConfig";
import { Skeleton } from "@/components/ui/skeleton";
import { styles, ELEMENT_COLORS, ELEMENT_LABELS } from "./constants";
import ElementPanel from "./ElementPanel";
import RadarComparisonChart from "./RadarComparisonChart";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  sortedAll: RadarGrowthEntry[];
  sortedWithSongs: RadarGrowthEntry[];
  activeTab: number;
  onTabChange: (i: number) => void;
  granularity: "month" | "year" | "version";
  compareVersion: string | null;
  usingFallbackComparison: boolean;
  currentVersion: string;
  isComparing: boolean;
  onCompareVersionChange?: (version: string) => void;
}

const RadarSectionUI = ({
  inView,
  sectionRef,
  sortedAll,
  sortedWithSongs,
  activeTab,
  onTabChange,
  granularity,
  compareVersion,
  usingFallbackComparison,
  currentVersion,
  isComparing,
  onCompareVersionChange,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const period = usePeriodPhrase(granularity);
  const currentEntry = sortedWithSongs[activeTab] ?? sortedWithSongs[0];

  return (
    <>
      <style>{styles}</style>
      <Stack asChild align="center" justify="center">
        <section
          ref={sectionRef}
          className="relative min-h-screen w-full px-5 py-24"
        >
          <Inline gap="md" align="center" justify="center" marginBottom="xl">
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
              {t("monthlyReview.radar.sectionTitle")}
            </Text>
            {compareVersion && onCompareVersionChange && (
              <CompareVersionConfig
                currentVersion={currentVersion}
                compareVersion={compareVersion}
                onChange={onCompareVersionChange}
              />
            )}
          </Inline>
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
            {usingFallbackComparison
              ? t("monthlyReview.radar.fallbackDesc")
              : tFormat("monthlyReview.radar.sectionDesc", { period })}
          </Text>

          <SectionCard
            className="max-w-2xl flex flex-col items-center gap-8"
            style={{
              animation: inView ? "radarFade 0.6s ease-out 0.25s both" : "none",
            }}
          >
            {isComparing ? (
              <Stack gap="xl" align="center" fullWidth>
                <Skeleton className="h-48 w-48 rounded-full" />
                <Skeleton className="h-6 w-full max-w-xs rounded-lg" />
                <Skeleton className="h-24 w-full rounded-xl" />
              </Stack>
            ) : (
              <>
                <RadarComparisonChart entries={sortedAll} inView={inView} />

                {sortedWithSongs.length > 0 && (
                  <>
                    <Inline
                      gap="md"
                      wrap
                      align="stretch"
                      justify="center"
                      fullWidth
                    >
                      {sortedWithSongs.map((entry, i) => {
                        const accent =
                          ELEMENT_COLORS[entry.element] ?? "#94a3b8";
                        const isActive = i === activeTab;
                        return (
                          <Button
                            variant="unstyled"
                            key={entry.element}
                            onClick={() => onTabChange(i)}
                            textSize="xs"
                            transition="all"
                            paddingX="xl"
                            paddingY="sm"
                            style={{
                              background: isActive
                                ? `${accent}22`
                                : "transparent",
                              border: `1px solid ${isActive ? accent : `${accent}44`}`,
                              color: isActive ? accent : `${accent}77`,
                            }}
                            weight="bold"
                          >
                            {ELEMENT_LABELS[entry.element]}
                            {!usingFallbackComparison && (
                              <Text
                                as="span"
                                variant="inherit"
                                opacity={70}
                                marginStart="sm"
                              >
                                {entry.totalDiff >= 0 ? "+" : ""}
                                {entry.totalDiff.toFixed(1)}
                              </Text>
                            )}
                          </Button>
                        );
                      })}
                    </Inline>

                    <div
                      className="w-full border-t pt-6"
                      style={{ borderColor: "rgba(255,255,255,0.07)" }}
                    >
                      {currentEntry && (
                        <ElementPanel
                          key={currentEntry.element}
                          entry={currentEntry}
                          inView={inView}
                        />
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </SectionCard>
        </section>
      </Stack>
    </>
  );
};

export default RadarSectionUI;
