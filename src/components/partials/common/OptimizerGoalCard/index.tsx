import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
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
      padX="sm"
      padY="xs"
      textStyle="bodyStrong"
      numeric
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
      <Swatch
        paint="track"
        position="relative"
        h={2}
        w="full"
        overflow="hidden"
      >
        <Box
          h="full"
          rounded="full"
          transition="all"
          duration={500}
          bg={isAchieved ? "bpim-success" : "bpim-primary"}
          style={{ width: `${pct}%` }}
        />
      </Swatch>
      <Flex align="center" justify="between" gap={2}>
        {from !== undefined && (
          <Flex direction="col" align="start" gap={0.5}>
            <Text textStyle="label" tone="subtle">
              {t("optimizer.bpiJourney.created")}
            </Text>
            <MiniBpiChip bpi={from} />
          </Flex>
        )}
        <Flex direction="col" align="center" gap={0.5}>
          <Text textStyle="label" tone={isAchieved ? "success" : "subtle"}>
            {t("optimizer.bpiJourney.current")}
            {isAchieved
              ? ` (${t("dashboard.optimizerProgress.achieved")})`
              : ""}
          </Text>
          <MiniBpiChip bpi={current} />
        </Flex>
        <Flex direction="col" align="end" gap={0.5}>
          <Text textStyle="label" tone="subtle">
            {t("optimizer.bpiJourney.target")}
          </Text>
          <MiniBpiChip bpi={to} />
        </Flex>
      </Flex>
    </Flex>
  );
};
