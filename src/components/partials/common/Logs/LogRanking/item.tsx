import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { getRankDetail } from "@/constants/iidx/rankBorders";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Badge } from "@/components/ui/badge";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TierText, {
  bpiGrowthTier,
  bpiTier,
  podiumTier,
  type Tier,
} from "@/components/ui/complex/iidx/tier-text/tier-text";

const ShareDataRow = ({
  label,
  prev,
  current,
  diff,
  diffTier,
  isBpi = false,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffTier: Tier;
  isBpi?: boolean;
}) => (
  <Flex w="full" align="center" justify="between" textStyle="lead" numeric>
    <Text w={7.5} textStyle="label" tone="subtle">
      {label}
    </Text>
    <Text w={13.75} textAlign="right" tone="muted">
      {isBpi ? prev.toFixed(2) : prev}
    </Text>
    <Box as={ChevronRight} mx={1} h={3} w={3} tone="subtle" />
    <Text w={13.75} textAlign="right" textStyle="strong" tone="default">
      {isBpi ? current.toFixed(2) : current}
    </Text>
    <TierText w={15} textAlign="right" textStyle="strong" tier={diffTier}>
      +{isBpi ? diff.toFixed(2) : diff}
    </TierText>
  </Flex>
);

const ScoreRow = ({
  label,
  prev,
  current,
  diff,
  diffTier,
  isBpi = false,
  isGrowth,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffTier: Tier;
  isBpi?: boolean;
  isGrowth: boolean;
}) => {
  const isTopBpi = !isGrowth && isBpi;
  return (
    <Flex
      align="center"
      justify="end"
      gap={1}
      numeric
      h={isGrowth || isTopBpi ? 6.5 : 5}
    >
      <Text w={6.25} textAlign="left" textStyle="label" tone="subtle">
        {label}
      </Text>
      {isGrowth ? (
        <>
          <Text w={11.25} textAlign="right" textStyle="body" tone="muted">
            {isBpi ? prev.toFixed(2) : prev}
          </Text>
          <Box as={ChevronRight} h={2} w={2} tone="subtle" />
          <Text w={11.25} textAlign="right" textStyle="bodyStrong" tone="muted">
            {isBpi ? current.toFixed(2) : current}
          </Text>
          <TierText
            w={15}
            textAlign="right"
            textStyle={isBpi ? "title" : "heading"}
            tier={diffTier}
          >
            +{isBpi ? diff.toFixed(2) : diff}
          </TierText>
        </>
      ) : (
        <Flex w={15} justify="end" align="baseline">
          {isTopBpi ? (
            <TierText
              textAlign="right"
              numeric
              textStyle="title"
              tier={diffTier}
            >
              {current.toFixed(2)}
            </TierText>
          ) : (
            <Text
              textAlign="right"
              numeric
              textStyle="bodyStrong"
              tone="default"
            >
              {isBpi ? current.toFixed(2) : current}
            </Text>
          )}
        </Flex>
      )}
    </Flex>
  );
};

interface RankItemProps {
  item: BatchDetailItem;
  rank: number;
  type: "growth" | "top";
  onClick: () => void;
  isSharing?: boolean;
}

const RankItem = ({ item, rank, type, onClick, isSharing }: RankItemProps) => {
  const { t } = useTranslation();
  const isGrowth = type === "growth";
  const isNew = !item.previous;

  const rankTier = podiumTier(rank);
  const diffBpiTier = isGrowth
    ? bpiGrowthTier(item.diff.bpi)
    : bpiTier(item.current.bpi);
  const prevEx = isNew ? 0 : item.current.exScore - item.diff.exScore;
  const prevBpi = isNew ? -15 : item.current.bpi - item.diff.bpi;

  const rankDetail = !isGrowth
    ? getRankDetail(item.current.exScore, item.notes * 2)
    : null;

  if (isSharing) {
    const fullDiff = String(item.difficulty || "").toUpperCase();

    return (
      <Surface variant="divided" w="full" pad="lg">
        <Flex direction="col" gap={2}>
          <Flex align="baseline" gap={3}>
            <TierText textStyle="display" numeric tier={rankTier}>
              {rank}
            </TierText>
            <Text lineClamp={2} textStyle="strong" tone="default">
              {item.title}
            </Text>
          </Flex>

          <Flex align="center" gap={2}>
            <Text textStyle="bodyStrong" tone="muted">
              ☆{item.level}
            </Text>
            <DifficultyChip difficulty={fullDiff} shape="label">
              {fullDiff}
            </DifficultyChip>
            {isNew && <Badge size="sm">{t("logs.rank.newBadge")}</Badge>}
          </Flex>

          <Flex w="full" direction="col" gap={1.5}>
            <ShareDataRow
              label="EX"
              prev={prevEx}
              current={item.current.exScore}
              diff={item.diff.exScore}
              diffTier="base"
            />
            <ShareDataRow
              label="BPI"
              prev={prevBpi}
              current={item.current.bpi}
              diff={item.diff.bpi}
              diffTier={diffBpiTier}
              isBpi
            />
          </Flex>
        </Flex>
      </Surface>
    );
  }

  return (
    <Surface
      variant="divided"
      interactive
      display="flex"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      align="center"
      justify="between"
      gap={2}
      pad={{ base: "md", md: "lg" }}
      cursor="pointer"
    >
      <Flex minW={0} flex={1} align="center" gap={3}>
        <Box w={5} shrink={0} textAlign="center">
          <TierText textStyle="title" numeric tier={rankTier}>
            {rank}
          </TierText>
        </Box>
        <Flex gap={0.5} minW={0} direction="col">
          <Text truncate textStyle="heading" tone="default">
            {item.title}
          </Text>
          <Flex wrap="wrap" align="center" gap={1.5}>
            <Surface
              as="span"
              variant="tint"
              padding="xs"
              textStyle="label"
              tone="muted"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Surface>
            <Text textStyle="label" numeric tone="subtle">
              ☆{item.level}
            </Text>
            {!isGrowth && rankDetail && (
              <Text textStyle="caption" numeric tone="muted">
                {rankDetail.label === "MAX-"
                  ? `MAX - ${rankDetail.shortage}`
                  : `${rankDetail.label} + ${rankDetail.surplus}`}
              </Text>
            )}
            {isNew && <Badge size="sm">NEW</Badge>}
          </Flex>
        </Flex>
      </Flex>

      <Flex shrink={0} direction="col" align="end">
        <ScoreRow
          label="EX"
          prev={prevEx}
          current={item.current.exScore}
          diff={item.diff.exScore}
          diffTier="base"
          isGrowth={isGrowth}
        />
        <ScoreRow
          label="BPI"
          prev={prevBpi}
          current={item.current.bpi}
          diff={item.diff.bpi}
          diffTier={diffBpiTier}
          isBpi
          isGrowth={isGrowth}
        />
      </Flex>
    </Surface>
  );
};

export default RankItem;
