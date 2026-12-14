import { useTranslation } from "@/hooks/common/useTranslation";
import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import GrowthChart, { PALETTE } from "../GrowthChart";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

function RivalsGrowthChartSection({
  ranking,
  timeline,
  hiddenKeys,
  onToggleKey,
  viewerAbsRank,
  viewerRateRank,
  totalParticipants,
  granularity,
  inView,
}: {
  ranking: MonthlyReviewData["rivalsGrowthRanking"];
  timeline: NonNullable<MonthlyReviewData["rivalsGrowthTimeline"]>;
  hiddenKeys: Set<string>;
  onToggleKey: (uid: string) => void;
  viewerAbsRank: number;
  viewerRateRank: number;
  totalParticipants: number;
  granularity: "month" | "year" | "version";
  inView: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        animation: inView ? "chartFade 0.8s ease-out 0.2s both" : "none",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(ellipse 80% 60% at 20% 50%, rgba(56,189,248,0.07) 0%, transparent 70%)",
            "radial-gradient(ellipse 60% 80% at 80% 30%, rgba(167,139,250,0.06) 0%, transparent 70%)",
            "radial-gradient(ellipse 50% 50% at 50% 90%, rgba(52,211,153,0.05) 0%, transparent 70%)",
            "linear-gradient(to bottom, rgba(8,8,14,0.7) 0%, rgba(8,8,14,0.2) 40%, rgba(8,8,14,0.2) 60%, rgba(8,8,14,0.85) 100%)",
          ].join(", "),
        }}
      />

      <div className="relative px-4 pb-4 pt-6 sm:px-10">
        {totalParticipants > 1 &&
          (viewerRateRank >= 0 || viewerAbsRank >= 0) && (
            <Inline
              gap="4xl"
              wrap
              align="stretch"
              justify="center"
              marginBottom="3xl"
            >
              {viewerAbsRank >= 0 && (
                <Stack gap="none" align="center" textAlign="center">
                  <Text
                    style={{ color: "rgba(255,255,255,0.3)" }}
                    variant="inherit"
                    as="p"
                    size="xs"
                    tracking="widest"
                    transform="uppercase"
                    marginBottom="micro"
                  >
                    {t("monthlyReview.rivals.bpiGrowthRank")}
                  </Text>
                  <Text
                    style={{
                      fontSize: "clamp(2rem, 6vw, 3.5rem)",
                      color: "#34d399",
                    }}
                    variant="inherit"
                    as="p"
                    weight="black"
                    leading="none"
                    tabular
                  >
                    {viewerAbsRank + 1}
                    <Text
                      style={{ color: "rgba(255,255,255,0.25)" }}
                      variant="inherit"
                      size="base"
                      weight="bold"
                      marginStart="xs"
                    >
                      / {totalParticipants}
                    </Text>
                  </Text>
                </Stack>
              )}
              {viewerRateRank >= 0 && (
                <Stack gap="none" align="center" textAlign="center">
                  <Text
                    style={{ color: "rgba(255,255,255,0.3)" }}
                    variant="inherit"
                    as="p"
                    size="xs"
                    tracking="widest"
                    transform="uppercase"
                    marginBottom="micro"
                  >
                    {t("monthlyReview.rivals.growthRateRank")}
                  </Text>
                  <Text
                    style={{
                      fontSize: "clamp(2rem, 6vw, 3.5rem)",
                      color: "#38bdf8",
                    }}
                    variant="inherit"
                    as="p"
                    weight="black"
                    leading="none"
                    tabular
                  >
                    {viewerRateRank + 1}
                    <Text
                      style={{ color: "rgba(255,255,255,0.25)" }}
                      variant="inherit"
                      size="base"
                      weight="bold"
                      marginStart="xs"
                    >
                      / {ranking!.byGrowthRate.length}
                    </Text>
                  </Text>
                </Stack>
              )}
            </Inline>
          )}

        <Inline
          gap="md"
          wrap
          align="center"
          justify="between"
          marginBottom="lg"
        >
          <Text
            style={{ color: "rgba(255,255,255,0.35)" }}
            as="p"
            variant="inherit"
            size="xs"
            weight="bold"
            tracking="display-widest"
            transform="uppercase"
          >
            {t("monthlyReview.rivals.growthTimeline")}
          </Text>
        </Inline>

        <Inline gap="lg" wrap align="stretch" marginBottom="xl">
          {timeline.map((p, i) => {
            const color = PALETTE[i] ?? PALETTE[PALETTE.length - 1];
            const hidden = hiddenKeys.has(p.userId);
            return (
              <Button
                variant="unstyled"
                key={p.userId}
                onClick={() => onToggleKey(p.userId)}
                textSize="10px"
                transition="all"
                display="flex"
                align="center"
                gap="sm"
                paddingX="md"
                paddingY="micro"
                style={{
                  color: hidden
                    ? "rgba(255,255,255,0.2)"
                    : "rgba(255,255,255,0.65)",
                  background: hidden ? "transparent" : `${color}14`,
                  border: `1px solid ${hidden ? "rgba(255,255,255,0.06)" : `${color}40`}`,
                }}
              >
                <Text
                  variant="inherit"
                  as="span"
                  display="inline-block"
                  width="4"
                  className="h-1.5 rounded-full"
                  style={{
                    background: hidden ? "rgba(255,255,255,0.15)" : color,
                    opacity: p.isViewer ? 1 : 0.8,
                  }}
                />
                {p.userName}
              </Button>
            );
          })}
        </Inline>

        <GrowthChart
          participants={timeline}
          hiddenKeys={hiddenKeys}
          granularity={granularity}
        />
      </div>
    </div>
  );
}

export default RivalsGrowthChartSection;
