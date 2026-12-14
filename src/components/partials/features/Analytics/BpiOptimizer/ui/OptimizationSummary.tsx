import { ArrowRight, Sparkles, AlertTriangle, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import BpiChip from "./BpiChip";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface OptimizationSummaryProps {
  result: OptimizationResult;
}

const OptimizationSummary = ({ result }: OptimizationSummaryProps) => {
  const { t, tFormat } = useTranslation();
  const {
    currentTotalBpi,
    targetTotalBpi,
    achievable,
    alreadyAchieved,
    steps,
    autoAdjustmentNote,
    originalTargetTotalBpi,
    maxAchievableBpi,
  } = result;
  const finalBpi =
    steps.length > 0
      ? steps[steps.length - 1].cumulativeTotalBpi
      : currentTotalBpi;

  if (alreadyAchieved) {
    return (
      <Inline
        borderColor="success-soft"
        background="success-soft"
        gap="lg"
        align="center"
        radius="card"
        border="default"
        padding="xl"
      >
        <Sparkles className="h-5 w-5 text-bpim-success shrink-0" />
        <Text variant="inherit" as="p" size="sm" weight="bold" color="success">
          {tFormat("optimizer.summary.alreadyAchieved", {
            bpi: targetTotalBpi,
          })}
        </Text>
      </Inline>
    );
  }

  if (!achievable) {
    return (
      <Stack gap="lg">
        <Stack
          borderColor="warning-strong-soft"
          background="warning-faint"
          gap="md"
          radius="card"
          border="default"
          padding="xl"
        >
          <Inline gap="lg" align="start">
            <AlertTriangle className="h-4 w-4 text-bpim-warning shrink-0 mt-0.5" />
            <Stack gap="xs">
              <Text
                variant="inherit"
                as="p"
                size="sm"
                weight="bold"
                color="warning"
              >
                {tFormat("optimizer.summary.notAchievable", {
                  bpi: targetTotalBpi,
                })}
              </Text>
              {maxAchievableBpi !== undefined && steps.length > 0 && (
                <Text as="p" variant="supporting">
                  {tFormat("optimizer.summary.maxAchievable", {
                    count: steps.length,
                    bpi: maxAchievableBpi.toFixed(2),
                  })}
                </Text>
              )}
              <Text
                variant="inherit"
                as="p"
                size="xs"
                color="subtle"
                marginTop="xs"
              >
                {t("optimizer.summary.tryMore")}
              </Text>
            </Stack>
          </Inline>
        </Stack>
        {steps.length > 0 && (
          <Stack
            gap="lg"
            radius="card"
            border="default"
            surface="base"
            padding="xl"
          >
            <Text as="p" variant="muted-strong-small">
              {t("optimizer.summary.partialRoute")}
            </Text>
            <Inline gap="md" wrap align="center">
              <BpiChip bpi={currentTotalBpi} />
              <ArrowRight className="h-4 w-4 text-bpim-muted shrink-0" />
              <BpiChip bpi={finalBpi} />
              <Badge
                variant="outline"
                className="border-bpim-warning/50 text-bpim-warning text-xs"
              >
                {tFormat("optimizer.summary.remaining", {
                  diff: (targetTotalBpi - finalBpi).toFixed(2),
                })}
              </Badge>
            </Inline>
            <Text as="p" variant="supporting">
              {tFormat("optimizer.summary.bpiGain", {
                count: steps.length,
                gain: (finalBpi - currentTotalBpi).toFixed(2),
              })}
            </Text>
          </Stack>
        )}
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      {autoAdjustmentNote && (
        <Inline
          borderColor="primary-soft"
          background="primary-faint"
          gap="md"
          align="start"
          radius="card"
          border="default"
          padding="lg"
        >
          <Info className="h-4 w-4 text-bpim-primary shrink-0 mt-0.5" />
          <Text
            variant="inherit"
            as="p"
            size="xs"
            color="primary"
            leading="snug"
          >
            {autoAdjustmentNote}
            {originalTargetTotalBpi !== undefined && (
              <Text variant="inherit" color="muted" marginStart="xs">
                （
                {tFormat("optimizer.summary.originalTarget", {
                  bpi: originalTargetTotalBpi.toFixed(2),
                })}
                ）
              </Text>
            )}
          </Text>
        </Inline>
      )}
      <Stack
        gap="xl"
        radius="card"
        border="default"
        surface="base"
        padding="xl"
      >
        <Inline gap="md" wrap align="center">
          <BpiChip bpi={currentTotalBpi} />
          <ArrowRight className="h-4 w-4 text-bpim-muted shrink-0" />
          <BpiChip bpi={finalBpi} />
          {finalBpi >= targetTotalBpi ? (
            <Badge className="bg-bpim-success/20 text-bpim-success border-bpim-success/30 text-xs">
              {t("optimizer.summary.achieved")}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-bpim-warning/50 text-bpim-warning text-xs"
            >
              {tFormat("optimizer.summary.remaining", {
                diff: (targetTotalBpi - finalBpi).toFixed(2),
              })}
            </Badge>
          )}
        </Inline>
        <Text as="p" variant="supporting">
          {tFormat("optimizer.summary.bpiGain", {
            count: steps.length,
            gain: (finalBpi - currentTotalBpi).toFixed(2),
          })}
        </Text>
      </Stack>
    </Stack>
  );
};

export default OptimizationSummary;
