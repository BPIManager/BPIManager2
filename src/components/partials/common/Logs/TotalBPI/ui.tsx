import { BpiCalculator } from "@/lib/bpi";
import { TrendingUp, TrendingDown, ChevronRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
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
    <Box asChild p={{ base: 4, md: 6 }}>
      <DashCard>
        <Flex
          direction={{ base: "col", md: "row" }}
          gap={{ base: 4, md: 10 }}
          align={{ md: "center" }}
        >
          <Flex w={{ base: "full", md: "auto" }} align="center" gap={4}>
            <Box
              rounded="xl"
              p={3}
              shrink={0}
              className={cn(bpiBgClass, bpiColorClass)}
            >
              <LordiconAnimation
                src="/lottie/trending-up.json"
                trigger="once"
                colorToken={bpiIconToken}
              />
            </Box>
          </Flex>

          <Flex flex={1} direction="col" align="start" gap={1} w="full">
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("logs.totalBpi.cardLabel")}
            </Text>
            <Flex wrap="wrap" align="baseline" gap={{ base: 2, md: 3 }}>
              <Text
                fontFamily="mono"
                fontSize={{ base: "lg", md: "2xl" }}
                fontWeight="bold"
                color="bpim-muted"
              >
                {prevBpi.toFixed(2)}
              </Text>
              <Box as={ChevronRight} h={3} w={3} color="bpim-subtle" />
              <Text
                fontFamily="mono"
                fontSize={{ base: "3xl", md: "4xl" }}
                fontWeight="bold"
                color="bpim-text"
                leading="none"
              >
                {currentBpi.toFixed(2)}
              </Text>
              <Flex
                align="center"
                gap={1}
                rounded="full"
                px={2}
                py={0.5}
                className={cn(bpiBgClass, bpiColorClass)}
              >
                <Box asChild h={3} w={3}>
                  <BpiIcon />
                </Box>
                <Text fontFamily="mono" fontSize="xs" fontWeight="bold">
                  {bpiDiff >= 0 ? "+" : ""}
                  {bpiDiff.toFixed(2)}
                </Text>
              </Flex>
            </Flex>
          </Flex>

          <Flex flex={1} direction="col" align="start" gap={1} w="full">
            <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
              {t("logs.estimatedRank.label")}
            </Text>
            <Flex wrap="wrap" align="baseline" gap={{ base: 2, md: 3 }}>
              <Box
                fontFamily="mono"
                fontWeight="bold"
                color="bpim-muted"
                fontSize={{ md: "xl" }}
              >
                {prevRank.toLocaleString()}
                <Text ml={0.5} fontSize="2xs">
                  {t("logs.rank.rankUnit")}
                </Text>
              </Box>
              <Box as={ChevronRight} h={3} w={3} color="bpim-subtle" />
              <Box
                fontFamily="mono"
                fontSize={{ base: "2xl", md: "3xl" }}
                fontWeight="bold"
                color="bpim-warning"
                leading="none"
              >
                {currentRank.toLocaleString()}
                <Text ml={0.5} fontSize="xs">
                  {t("logs.rank.rankUnit")}
                </Text>
              </Box>
              {rankDiff !== 0 && (
                <Flex align="center" gap={1} className={rankColorClass}>
                  <Box asChild h={3} w={3}>
                    <RankIcon />
                  </Box>
                  <Text fontFamily="mono" fontSize="xs" fontWeight="bold">
                    {Math.abs(rankDiff)}
                  </Text>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Flex>
      </DashCard>
    </Box>
  );
};

export default BatchTotalBpiCard;
