import ProgressBar from "@/components/ui/complex/data/progress-bar/progress-bar";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

export const MiniBpiChip = ({ bpi }: { bpi: number }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Surface
      as="span"
      variant="ghost"
      padding="xs"
      display="inline-flex"
      align="center"
      justify="center"
      textStyle="bodyStrong"
      numeric
      style={{ backgroundColor: bg, color }}
    >
      {bpi.toFixed(2)}
    </Surface>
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
      <ProgressBar
        ratio={pct / 100}
        size="md"
        tone={isAchieved ? "success" : "primary"}
      />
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
