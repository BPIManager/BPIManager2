"use client";

import type {
  MonthlyReviewData,
  ArenaVersionHistoryEntry,
} from "@/types/stats/monthlyReview";
import { SectionCard } from "../SectionCard";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePeriodPhrase } from "../usePeriodPhrase";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { ARENA_CLASS_STYLES as CLASS_STYLES } from "@/constants/iidx/arenaRankStyles";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const styles = `
  @keyframes arenaPop  { 0%{opacity:0;transform:scale(0.6) rotate(-8deg)} 70%{transform:scale(1.08) rotate(1deg)} 100%{opacity:1;transform:scale(1) rotate(0)} }
  @keyframes arenaGlow { 0%,100%{box-shadow:0 0 60px var(--glow),0 0 120px var(--glow2)} 50%{box-shadow:0 0 100px var(--glow),0 0 200px var(--glow2)} }
  @keyframes statIn    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes titleIn   { from{opacity:0;letter-spacing:0.6em} to{opacity:1;letter-spacing:0.2em} }
`;

interface Props {
  arena: MonthlyReviewData["arena"];
  versionHistory: ArenaVersionHistoryEntry[];
  granularity: "month" | "year" | "version";
  inView: boolean;
  sectionRef: React.RefObject<HTMLDivElement>;
  a1Ref: React.RefObject<HTMLSpanElement | null>;
}

const ArenaSectionUI = ({
  arena,
  versionHistory,
  granularity,
  inView,
  sectionRef,
  a1Ref,
}: Props) => {
  const { t, tFormat } = useTranslation();
  const period = usePeriodPhrase(granularity);
  const s = CLASS_STYLES[arena?.bestClass ?? "B5"] ?? CLASS_STYLES["B5"];

  return (
    <>
      <style>{styles}</style>
      <Stack asChild align="center" justify="center">
        <section
          ref={sectionRef}
          className="relative min-h-screen w-full px-6 py-24"
        >
          <Text
            style={{
              fontSize: "clamp(1.25rem, 4vw, 2rem)",
              color: "rgba(255,255,255,0.5)",
              animation: inView ? "titleIn 0.8s ease-out both" : "none",
            }}
            as="h2"
            variant="inherit"
            marginBottom="8xl"
            align="center"
            weight="black"
            tracking="display"
            transform="uppercase"
          >
            {t("monthlyReview.arena.sectionHeading")}
          </Text>

          {arena && (
            <SectionCard
              className="max-w-sm flex flex-col items-center"
              style={{
                animation: inView ? "statIn 0.6s ease-out 0.1s both" : "none",
              }}
            >
              <Stack
                radius="3xl"
                style={
                  {
                    width: "clamp(160px, 30vw, 260px)",
                    height: "clamp(160px, 30vw, 260px)",
                    border: `2px solid ${s.border}`,
                    background: `radial-gradient(ellipse at center, ${s.glow2} 0%, rgba(8,8,14,0.6) 70%)`,
                    "--glow": s.glow,
                    "--glow2": s.glow2,
                    animation: inView
                      ? "arenaPop 0.8s cubic-bezier(0.22,1,0.36,1) 0.2s both, arenaGlow 3s ease-in-out 1.2s infinite"
                      : "none",
                  } as React.CSSProperties
                }
                gap="none"
                align="center"
                justify="center"
              >
                <Text
                  style={{
                    fontSize: "clamp(4rem, 12vw, 8rem)",
                    color: s.text,
                    textShadow: `0 0 40px ${s.glow}`,
                  }}
                  variant="inherit"
                  weight="black"
                  leading="none"
                >
                  {arena.bestClass}
                </Text>
                {arena.bestRank != null && (
                  <span
                    style={{
                      color: `${s.text}88`,
                      fontSize: "0.9rem",
                      marginTop: 4,
                    }}
                  >
                    #{arena.bestRank}
                  </span>
                )}
              </Stack>

              {arena.maxA1Continue != null && (
                <Stack
                  borderSide="top"
                  paddingTop="3xl"
                  style={{
                    borderColor: "rgba(255,255,255,0.07)",
                    animation: inView
                      ? "statIn 0.6s ease-out 0.8s both"
                      : "none",
                  }}
                  gap="xs"
                  align="center"
                  fullWidth
                  marginTop="4xl"
                >
                  <Text
                    ref={a1Ref}
                    style={{
                      fontSize: "clamp(2.5rem, 7vw, 4.5rem)",
                      color: "#fde047",
                    }}
                    variant="inherit"
                    weight="black"
                    tabular
                  >
                    0
                  </Text>
                  <Text
                    style={{ color: "rgba(255,255,255,0.3)" }}
                    variant="inherit"
                    size="10px"
                    tracking="widest"
                    transform="uppercase"
                  >
                    {t("monthlyReview.arena.maxA1Continue")}
                  </Text>
                </Stack>
              )}

              <Text
                style={{
                  color: "rgba(255,255,255,0.35)",
                  animation: inView ? "statIn 0.6s ease-out 1s both" : "none",
                }}
                variant="inherit"
                as="p"
                size="sm"
                align="center"
                leading="relaxed"
                marginTop="3xl"
              >
                {[
                  tFormat("monthlyReview.arena.summaryText", {
                    period,
                    class: arena.bestClass,
                  }),
                  arena.bestRank != null
                    ? tFormat("monthlyReview.arena.summaryRank", {
                        rank: String(arena.bestRank),
                      })
                    : null,
                  arena.maxA1Continue != null && arena.maxA1Continue > 0
                    ? tFormat("monthlyReview.arena.summaryA1", {
                        count: String(arena.maxA1Continue),
                      })
                    : null,
                ]
                  .filter(Boolean)
                  .join(" ")}
              </Text>
            </SectionCard>
          )}

          {versionHistory.length > 0 && (
            <SectionCard
              className="mt-8 max-w-sm flex flex-col gap-3"
              style={{
                animation: inView ? "statIn 0.6s ease-out 1.1s both" : "none",
              }}
            >
              <Text
                style={{ color: "rgba(255,255,255,0.3)" }}
                as="p"
                variant="inherit"
                size="10px"
                weight="bold"
                tracking="display"
                transform="uppercase"
              >
                {t("monthlyReview.arena.versionHistoryTitle")}
              </Text>
              <Stack gap="sm">
                {versionHistory.map((v) => {
                  const vs = CLASS_STYLES[v.arenaClass] ?? CLASS_STYLES["B5"];
                  return (
                    <Inline
                      key={v.version}
                      style={{ background: "rgba(255,255,255,0.03)" }}
                      gap="none"
                      align="center"
                      justify="between"
                      radius="lg"
                      paddingX="lg"
                      paddingY="sm"
                    >
                      <Text
                        style={{ color: "rgba(255,255,255,0.55)" }}
                        variant="inherit"
                        size="xs"
                        weight="bold"
                      >
                        {v.version === "INF"
                          ? "INF"
                          : `IIDX ${getVersionNameFromNumber(v.version)}`}
                      </Text>
                      <Inline asChild gap="sm" align="center">
                        <span>
                          <Text
                            style={{
                              color: vs.text,
                              width: 28,
                              textAlign: "right",
                            }}
                            variant="inherit"
                            size="xs"
                            weight="black"
                          >
                            {v.arenaClass}
                          </Text>
                          <Text
                            style={{
                              color: "rgba(255,255,255,0.3)",
                              width: 48,
                              textAlign: "right",
                            }}
                            variant="inherit"
                            size="10px"
                            tabular
                          >
                            {v.arenaRank != null ? `#${v.arenaRank}` : ""}
                          </Text>
                        </span>
                      </Inline>
                    </Inline>
                  );
                })}
              </Stack>
              <Text
                style={{ color: "rgba(255,255,255,0.25)" }}
                variant="inherit"
                as="p"
                size="10px"
                leading="relaxed"
              >
                {t("monthlyReview.arena.versionHistoryNote")}
              </Text>
            </SectionCard>
          )}
        </section>
      </Stack>
    </>
  );
};

export default ArenaSectionUI;
