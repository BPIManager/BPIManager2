import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { getRankDetail } from "@/constants/iidx/rankBorders";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const ShareDataRow = ({
  label,
  prev,
  current,
  diff,
  diffColor,
  isBpi = false,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffColor: string;
  isBpi?: boolean;
}) => (
  <Flex
    w="full"
    align="center"
    justify="between"
    fontFamily="mono"
    fontSize="sm"
    leading="none"
  >
    <Text w={7.5} fontSize="2xs" fontWeight="bold" color="bpim-subtle">
      {label}
    </Text>
    <Text w={13.75} textAlign="right" color="bpim-muted">
      {isBpi ? prev.toFixed(2) : prev}
    </Text>
    <Box as={ChevronRight} mx={1} h={3} w={3} color="bpim-subtle" />
    <Text w={13.75} textAlign="right" fontWeight="bold" color="bpim-text">
      {isBpi ? current.toFixed(2) : current}
    </Text>
    <Text w={15} textAlign="right" fontWeight="bold" className={diffColor}>
      +{isBpi ? diff.toFixed(2) : diff}
    </Text>
  </Flex>
);

const ScoreRow = ({
  label,
  prev,
  current,
  diff,
  diffColor,
  isBpi = false,
  isGrowth,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffColor: string;
  isBpi?: boolean;
  isGrowth: boolean;
}) => {
  const isTopBpi = !isGrowth && isBpi;
  return (
    <Flex
      align="center"
      justify="end"
      gap={1}
      fontFamily="mono"
      leading="none"
      h={isGrowth || isTopBpi ? 6.5 : 5}
    >
      <Text
        w={6.25}
        textAlign="left"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-subtle"
      >
        {label}
      </Text>
      {isGrowth ? (
        <>
          <Text w={11.25} textAlign="right" fontSize="xs" color="bpim-muted">
            {isBpi ? prev.toFixed(2) : prev}
          </Text>
          <Box as={ChevronRight} h={2} w={2} color="bpim-subtle" />
          <Text
            w={11.25}
            textAlign="right"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
          >
            {isBpi ? current.toFixed(2) : current}
          </Text>
          <Text
            w={15}
            textAlign="right"
            fontWeight="bold"
            fontSize={isBpi ? "lg" : "sm"}
            className={diffColor}
          >
            +{isBpi ? diff.toFixed(2) : diff}
          </Text>
        </>
      ) : (
        <Flex w={15} justify="end" align="baseline">
          <Text
            textAlign="right"
            fontFamily="mono"
            fontSize={isTopBpi ? "lg" : "xs"}
            fontWeight={isTopBpi ? "black" : "bold"}
            color={!isTopBpi ? "bpim-text" : undefined}
            className={isTopBpi ? diffColor : undefined}
          >
            {isBpi ? current.toFixed(2) : current}
          </Text>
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

  const getBpiColor = (val: number) => {
    if (isGrowth) {
      if (val >= 10) return "text-bpim-danger";
      if (val >= 5) return "text-bpim-warning";
      if (val >= 3) return "text-yellow-300";
      if (val >= 1) return "text-bpim-success";
      return "text-cyan-400";
    }
    if (val >= 100) return "text-pink-400";
    if (val >= 70) return "text-yellow-300";
    if (val >= 40) return "text-bpim-success";
    if (val >= 0) return "text-bpim-primary";
    return "text-bpim-muted";
  };

  const rankColor =
    rank === 1
      ? "text-yellow-400"
      : rank === 2
        ? "text-bpim-muted"
        : rank === 3
          ? "text-bpim-warning"
          : "text-bpim-subtle";

  const diffBpiColor = getBpiColor(isGrowth ? item.diff.bpi : item.current.bpi);
  const prevEx = isNew ? 0 : item.current.exScore - item.diff.exScore;
  const prevBpi = isNew ? -15 : item.current.bpi - item.diff.bpi;

  const rankDetail = !isGrowth
    ? getRankDetail(item.current.exScore, item.notes * 2)
    : null;

  if (isSharing) {
    const fullDiff = String(item.difficulty || "").toUpperCase();

    return (
      <Box w="full" borderB borderColor="bpim-border" bg="bpim-bg" p={4}>
        <Flex direction="col" gap={2}>
          <Flex align="baseline" gap={3}>
            <Text
              fontFamily="mono"
              fontSize="xl"
              fontWeight="bold"
              leading="none"
              className={rankColor}
            >
              {rank}
            </Text>
            <Text lineClamp={2} fontWeight="bold" color="bpim-text">
              {item.title}
            </Text>
          </Flex>

          <Flex align="center" gap={2}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              ☆{item.level}
            </Text>
            <Text
              rounded="sm"
              px={1.5}
              py={0.5}
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-text"
              bg={
                fullDiff === "LEGGENDARIA"
                  ? "bpim-danger"
                  : fullDiff === "ANOTHER"
                    ? "purple-600"
                    : "bpim-primary"
              }
            >
              {fullDiff}
            </Text>
            {isNew && (
              <Text
                rounded="sm"
                bg="purple-600"
                px={1.5}
                py={0.5}
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-text"
              >
                {t("logs.rank.newBadge")}
              </Text>
            )}
          </Flex>

          <Flex mt={1} w="full" direction="col" gap={1.5}>
            <ShareDataRow
              label="EX"
              prev={prevEx}
              current={item.current.exScore}
              diff={item.diff.exScore}
              diffColor="text-bpim-primary"
            />
            <ShareDataRow
              label="BPI"
              prev={prevBpi}
              current={item.current.bpi}
              diff={item.diff.bpi}
              diffColor={diffBpiColor}
              isBpi
            />
          </Flex>
        </Flex>
      </Box>
    );
  }

  return (
    <Flex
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
      borderB
      borderColor="bpim-border"
      p={{ base: 3, md: 4 }}
      transition="colors"
      cursor="pointer"
      bg={rank <= 3 ? undefined : "transparent"}
      _hover={{ bg: "bpim-overlay" }}
    >
      <Flex minW={0} flex={1} align="center" gap={3}>
        <Box w={5} shrink={0} textAlign="center">
          <Text
            fontFamily="mono"
            fontSize="lg"
            fontWeight="bold"
            leading="none"
            className={rankColor}
          >
            {rank}
          </Text>
        </Box>
        <Flex minW={0} direction="col">
          <Text
            truncate
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
            leading="tight"
          >
            {item.title}
          </Text>
          <Flex mt={0.5} wrap="wrap" align="center" gap={1.5}>
            <Text
              rounded="sm"
              bg="bpim-surface-2"
              px={1}
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-subtle"
              fontFamily="mono"
            >
              ☆{item.level}
            </Text>
            {!isGrowth && rankDetail && (
              <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
                {rankDetail.label === "MAX-"
                  ? `MAX - ${rankDetail.shortage}`
                  : `${rankDetail.label} + ${rankDetail.surplus}`}
              </Text>
            )}
            {isNew && (
              <Text
                rounded="sm"
                bg="purple-600"
                px={1}
                fontSize="2xs"
                fontWeight="bold"
                color="white"
                leading="none"
                py={0.5}
              >
                NEW
              </Text>
            )}
          </Flex>
        </Flex>
      </Flex>

      <Flex shrink={0} direction="col" align="end">
        <ScoreRow
          label="EX"
          prev={prevEx}
          current={item.current.exScore}
          diff={item.diff.exScore}
          diffColor="text-bpim-primary"
          isGrowth={isGrowth}
        />
        <ScoreRow
          label="BPI"
          prev={prevBpi}
          current={item.current.bpi}
          diff={item.diff.bpi}
          diffColor={diffBpiColor}
          isBpi
          isGrowth={isGrowth}
        />
      </Flex>
    </Flex>
  );
};

export default RankItem;
