import { BpiCalculator } from "@/lib/bpi";
import { TrendingUp, TrendingDown, ChevronRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const BatchTotalBpiCard = ({
  pagination,
}: {
  pagination: {
    prev?: { totalBpi?: number } | null;
    current?: { totalBpi?: number } | null;
  };
}) => {
  const { t } = useTranslation();
  const prevBpi = pagination.prev?.totalBpi ?? -15;
  const currentBpi = pagination.current?.totalBpi ?? -15;
  const bpiDiff = currentBpi - prevBpi;

  const prevRank = BpiCalculator.estimateRank(prevBpi);
  const currentRank = BpiCalculator.estimateRank(currentBpi);
  const rankDiff = prevRank - currentRank;

  const BpiIcon = bpiDiff > 0 ? TrendingUp : bpiDiff < 0 ? TrendingDown : Minus;
  const bpiColorClass =
    bpiDiff > 0
      ? "text-bpim-primary"
      : bpiDiff < 0
        ? "text-bpim-danger"
        : "text-bpim-muted";
  const bpiIconToken =
    bpiDiff > 0 ? "primary" : bpiDiff < 0 ? "danger" : "text-muted";
  const bpiBgClass =
    bpiDiff > 0
      ? "bg-bpim-primary/10"
      : bpiDiff < 0
        ? "bg-bpim-danger/10"
        : "bg-slate-500/10";

  const RankIcon =
    rankDiff > 0 ? TrendingUp : rankDiff < 0 ? TrendingDown : Minus;
  const rankColorClass = rankDiff > 0 ? "text-bpim-warning" : "text-bpim-muted";

  return (
    <DashboardCard className="mb-4 p-4 md:p-6">
      <Stack gap="xl" rowAt="md" rowAlign="center" mdGap="5xl">
        <Inline mdWidth="auto" gap="xl" align="center" fullWidth>
          <div
            className={cn("rounded-xl p-3 shrink-0", bpiBgClass, bpiColorClass)}
          >
            <LordiconAnimation
              src="/lottie/trending-up.json"
              trigger="once"
              colorToken={bpiIconToken}
            />
          </div>
        </Inline>

        <Stack gap="xs" align="start" grow fullWidth>
          <Text variant="eyebrow">{t("logs.totalBpi.cardLabel")}</Text>
          <Inline gap="md" wrap align="baseline" mdGap="lg">
            <Text
              mdSize="2xl"
              variant="inherit"
              size="lg"
              weight="bold"
              color="muted"
              family="mono"
            >
              {prevBpi.toFixed(2)}
            </Text>
            <ChevronRight className="h-3 w-3 text-bpim-subtle" />
            <Text
              mdSize="4xl"
              variant="inherit"
              size="3xl"
              weight="bold"
              color="text"
              leading="none"
              family="mono"
            >
              {currentBpi.toFixed(2)}
            </Text>
            <div
              className={cn(
                "flex items-center gap-1 rounded-full px-2 py-0.5",
                bpiBgClass,
                bpiColorClass,
              )}
            >
              <BpiIcon className="h-3 w-3" />
              <Text variant="inherit" size="xs" weight="bold" family="mono">
                {bpiDiff >= 0 ? "+" : ""}
                {bpiDiff.toFixed(2)}
              </Text>
            </div>
          </Inline>
        </Stack>

        <Stack gap="xs" align="start" grow fullWidth>
          <Text variant="eyebrow">{t("logs.estimatedRank.label")}</Text>
          <Inline gap="md" wrap align="baseline" mdGap="lg">
            <div className="font-mono text-md font-bold text-bpim-muted md:text-xl">
              {prevRank.toLocaleString()}
              <Text variant="inherit" size="10px" marginStart="micro">
                {t("logs.rank.rankUnit")}
              </Text>
            </div>
            <ChevronRight className="h-3 w-3 text-bpim-subtle" />
            <div className="font-mono text-2xl font-bold text-bpim-warning leading-none md:text-3xl">
              {currentRank.toLocaleString()}
              <Text variant="inherit" size="xs" marginStart="micro">
                {t("logs.rank.rankUnit")}
              </Text>
            </div>
            {rankDiff !== 0 && (
              <div className={cn("flex items-center gap-1", rankColorClass)}>
                <RankIcon className="h-3 w-3" />
                <Text variant="inherit" size="xs" weight="bold" family="mono">
                  {Math.abs(rankDiff)}
                </Text>
              </div>
            )}
          </Inline>
        </Stack>
      </Stack>
    </DashboardCard>
  );
};

export default BatchTotalBpiCard;
