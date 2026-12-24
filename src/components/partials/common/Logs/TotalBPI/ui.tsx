import { BpiCalculator } from "@/lib/bpi";
import Delta from "@/components/ui/complex/data/delta/delta";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import type { BpiTrailPoint } from "@/components/ui/complex/media/bpi-trail/bpi-trail";
import BpiPoster from "@/components/ui/complex/iidx/bpi-poster/bpi-poster";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const BatchTotalBpiCard = ({
  pagination,
  trail,
}: {
  pagination: {
    prev?: { totalBpi?: number } | null;
    current?: { totalBpi?: number } | null;
  };
  /** カードの地に描く、この更新までの推移 */
  trail?: BpiTrailPoint[];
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
    <BpiPoster
      trail={trail}
      label={t("logs.totalBpi.cardLabel")}
      bpi={currentBpi}
      prevBpi={hasPrev ? prevBpi : undefined}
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
  );
};

export default BatchTotalBpiCard;
