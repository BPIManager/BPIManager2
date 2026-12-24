import { BpiCalculator } from "@/lib/bpi";
import { ChevronRight } from "lucide-react";
import Delta, { DeltaFill } from "@/components/ui/complex/data/delta/delta";
import Shine from "@/components/ui/complex/media/shine/shine";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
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

  const bpiIconToken =
    bpiDiff > 0 ? "primary" : bpiDiff < 0 ? "danger" : "text-muted";

  const isRecord = pagination.prev?.totalBpi !== undefined && bpiDiff > 0;

  return (
    <Shine active={isRecord}>
      <DashCard padding="lg">
        <Flex
          direction={{ base: "col", md: "row" }}
          gap={{ base: 4, md: 8 }}
          align={{ md: "center" }}
        >
          <Box display={{ base: "hidden", md: "block" }}>
            <DeltaFill value={bpiDiff} up="primary">
              <LordiconAnimation
                src="/lottie/trending-up.json"
                trigger="once"
                colorToken={bpiIconToken}
              />
            </DeltaFill>
          </Box>

          <Flex flex={1} direction="col" align="start" gap={1} w="full">
            <Text textStyle="label" tone="muted">
              {t("logs.totalBpi.cardLabel")}
            </Text>
            <Flex wrap="wrap" align="baseline" gap={{ base: 2, md: 3 }}>
              <Text textStyle="title" numeric tone="muted">
                {prevBpi.toFixed(2)}
              </Text>
              <Box as={ChevronRight} h={3} w={3} tone="subtle" />
              <Text textStyle="hero" numeric tone="default">
                <RollingNumber value={currentBpi.toFixed(2)} />
              </Text>
              <Delta
                value={bpiDiff}
                digits={2}
                up="primary"
                variant="pill"
                size="md"
              />
            </Flex>
          </Flex>

          <Flex flex={1} direction="col" align="start" gap={1} w="full">
            <Text textStyle="label" tone="muted">
              {t("logs.estimatedRank.label")}
            </Text>
            <Flex wrap="wrap" align="baseline" gap={{ base: 2, md: 3 }}>
              <Box textStyle="display" numeric tone="muted">
                {prevRank.toLocaleString()}
                <Text ml={0.5} textStyle="caption">
                  {t("logs.rank.rankUnit")}
                </Text>
              </Box>
              <Box as={ChevronRight} h={3} w={3} tone="subtle" />
              <Box textStyle="display" numeric tone="warning">
                <RollingNumber value={currentRank.toLocaleString()} />
                <Text ml={0.5} textStyle="body">
                  {t("logs.rank.rankUnit")}
                </Text>
              </Box>
              {rankDiff !== 0 && (
                <Delta
                  value={rankDiff}
                  abs
                  up="warning"
                  downTone={false}
                  size="md"
                />
              )}
            </Flex>
          </Flex>
        </Flex>
      </DashCard>
    </Shine>
  );
};

export default BatchTotalBpiCard;
