import ProgressBar from "@/components/ui/complex/data/progress-bar/progress-bar";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import BpiChip from "@/components/ui/complex/iidx/bpi-chip/bpi-chip";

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
            <BpiChip bpi={from} />
          </Flex>
        )}
        <Flex direction="col" align="center" gap={0.5}>
          <Text textStyle="label" tone={isAchieved ? "success" : "subtle"}>
            {t("optimizer.bpiJourney.current")}
            {isAchieved
              ? ` (${t("dashboard.optimizerProgress.achieved")})`
              : ""}
          </Text>
          <BpiChip bpi={current} />
        </Flex>
        <Flex direction="col" align="end" gap={0.5}>
          <Text textStyle="label" tone="subtle">
            {t("optimizer.bpiJourney.target")}
          </Text>
          <BpiChip bpi={to} />
        </Flex>
      </Flex>
    </Flex>
  );
};
