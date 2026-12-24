import { BpiCalculator } from "@/lib/bpi";
import Delta from "@/components/ui/complex/data/delta/delta";
import Shine from "@/components/ui/complex/media/shine/shine";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import BpiPoster from "@/components/ui/complex/iidx/bpi-poster/bpi-poster";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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

  const hasPrev = pagination.prev?.totalBpi !== undefined;

  return (
    <Shine active={hasPrev && bpiDiff > 0}>
      <BpiPoster
        label={t("logs.totalBpi.cardLabel")}
        bpi={currentBpi}
        prevBpi={hasPrev ? prevBpi : undefined}
        scale={{
          min: t("dashboard.currentBpi.scaleMin"),
          max: t("dashboard.currentBpi.scaleMax"),
        }}
        aside={
          <>
            {hasPrev && (
              <Flex direction="col" gap={0.5}>
                <Text textStyle="label" numeric>
                  {t("share.card.prev")} {prevBpi.toFixed(2)}
                </Text>
                <Text textStyle="hero" numeric>
                  {bpiDiff > 0 ? "+" : ""}
                  {bpiDiff.toFixed(2)}
                </Text>
              </Flex>
            )}
            <Flex direction="col" gap={0.5}>
              <Text textStyle="label">{t("logs.estimatedRank.label")}</Text>
              <Flex align="baseline" gap={1} whitespace="nowrap">
                <Text textStyle="displayTight" numeric>
                  <RollingNumber value={currentRank.toLocaleString()} />
                </Text>
                <Text textStyle="bodyStrong">{t("logs.rank.rankUnit")}</Text>
                {hasPrev && rankDiff !== 0 && (
                  <Delta value={rankDiff} abs downTone={false} size="md" />
                )}
              </Flex>
            </Flex>
          </>
        }
      />
    </Shine>
  );
};

export default BatchTotalBpiCard;
