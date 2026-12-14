import { cn } from "@/lib/utils";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { useTranslation } from "@/hooks/common/useTranslation";
import { journeyPct } from "@/utils/goals/progress";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export const MiniBpiChip = ({ bpi }: { bpi: number }) => {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <Inline
      asChild
      inline
      align="center"
      justify="center"
      paddingX="sm"
      paddingY="micro"
    >
      <Text
        className="rounded"
        style={{ backgroundColor: bg, color }}
        variant="inherit"
        size="xs"
        weight="bold"
        family="mono"
      >
        {bpi.toFixed(2)}
      </Text>
    </Inline>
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
    <Stack gap="sm" fullWidth>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-bpim-muted/15">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isAchieved ? "bg-bpim-success" : "bg-bpim-primary",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      <Inline gap="md" align="center" justify="between">
        {from !== undefined && (
          <Stack gap="micro" align="start">
            <Text
              variant="inherit"
              size="9px"
              weight="bold"
              color="subtle"
              tracking="wide"
              transform="uppercase"
            >
              {t("optimizer.bpiJourney.created")}
            </Text>
            <MiniBpiChip bpi={from} />
          </Stack>
        )}
        <Stack gap="micro" align="center">
          <Text
            variant="inherit"
            as="span"
            className={cn(
              "text-[9px] font-bold uppercase tracking-wide",
              isAchieved ? "text-bpim-success" : "text-bpim-subtle",
            )}
          >
            {t("optimizer.bpiJourney.current")}
            {isAchieved
              ? ` (${t("dashboard.optimizerProgress.achieved")})`
              : ""}
          </Text>
          <MiniBpiChip bpi={current} />
        </Stack>
        <Stack gap="micro" align="end">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="subtle"
            tracking="wide"
            transform="uppercase"
          >
            {t("optimizer.bpiJourney.target")}
          </Text>
          <MiniBpiChip bpi={to} />
        </Stack>
      </Inline>
    </Stack>
  );
};
