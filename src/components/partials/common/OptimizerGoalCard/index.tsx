import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

export const MiniBpiChip = ({ bpi }: { bpi: number }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Flex
      as="span"
      inline
      align="center"
      justify="center"
      rounded
      px={1.5}
      py={0.5}
      fontFamily="mono"
      fontSize="xs"
      fontWeight="bold"
      style={{ backgroundColor: bg, color }}
    >
      {bpi.toFixed(2)}
    </Flex>
  );
};

export const BpiJourneyBar = ({
  from,
  current,
  to,
  showAchievedState = true,
}: {
  from?: number;
  current: number;
  to: number;
  showAchievedState?: boolean;
}) => {
  const { t } = useTranslation();
  const pct = journeyPct(from ?? current, current, to);
  const isAchieved = showAchievedState && current >= to;

  return (
    <Flex w="full" direction="col" gap={1.5}>
      <Box
        position="relative"
        h={2}
        w="full"
        overflow="hidden"
        rounded="full"
        bg="bpim-muted/15"
      >
        <Box
          h="full"
          rounded="full"
          transition="all"
          duration={500}
          bg={isAchieved ? "bpim-success" : "bpim-primary"}
          style={{ width: `${pct}%` }}
        />
      </Box>
      <Flex align="center" justify="between" gap={2}>
        {from !== undefined && (
          <Flex direction="col" align="start" gap={0.5}>
            <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
              {t("optimizer.bpiJourney.created")}
            </Text>
            <MiniBpiChip bpi={from} />
          </Flex>
        )}
        <Flex direction="col" align="center" gap={0.5}>
          <Text
            fontSize="2xs"
            fontWeight="bold"
            color={isAchieved ? "bpim-success" : "bpim-subtle"}
          >
            {t("optimizer.bpiJourney.current")}
            {isAchieved
              ? ` (${t("dashboard.optimizerProgress.achieved")})`
              : ""}
          </Text>
          <MiniBpiChip bpi={current} />
        </Flex>
        <Flex direction="col" align="end" gap={0.5}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
            {t("optimizer.bpiJourney.target")}
          </Text>
          <MiniBpiChip bpi={to} />
        </Flex>
      </Flex>
    </Flex>
  );
};
