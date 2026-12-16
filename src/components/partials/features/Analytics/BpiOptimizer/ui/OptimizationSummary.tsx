import { ArrowRight, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import BpiChip from "./BpiChip";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Notice
        tone="success"
        icon={Sparkles}
        title={tFormat("optimizer.summary.alreadyAchieved", {
          bpi: targetTotalBpi,
        })}
      />
    );
  }

  if (!achievable) {
    return (
      <Flex direction="col" gap={3}>
        <Notice
          tone="warning"
          title={tFormat("optimizer.summary.notAchievable", {
            bpi: targetTotalBpi,
          })}
        >
          {maxAchievableBpi !== undefined && steps.length > 0 && (
            <Text as="p" tone="muted">
              {tFormat("optimizer.summary.maxAchievable", {
                count: steps.length,
                bpi: maxAchievableBpi.toFixed(2),
              })}
            </Text>
          )}
          <Text as="p" tone="subtle">
            {t("optimizer.summary.tryMore")}
          </Text>
        </Notice>
        {steps.length > 0 && (
          <Flex asChild direction="col" gap={3}>
            <DashCard padding="md">
              <Text as="p" textStyle="bodyStrong" tone="muted">
                {t("optimizer.summary.partialRoute")}
              </Text>
              <Flex align="center" gap={2} wrap="wrap">
                <BpiChip bpi={currentTotalBpi} />
                <Box as={ArrowRight} h={4} w={4} tone="muted" shrink={0} />
                <BpiChip bpi={finalBpi} />
                <Box
                  asChild
                  borderColor="bpim-warning/50"
                  textStyle="body"
                  tone="warning"
                >
                  <Badge variant="outline">
                    {tFormat("optimizer.summary.remaining", {
                      diff: (targetTotalBpi - finalBpi).toFixed(2),
                    })}
                  </Badge>
                </Box>
              </Flex>
              <Text as="p" textStyle="body" tone="muted">
                {tFormat("optimizer.summary.bpiGain", {
                  count: steps.length,
                  gain: (finalBpi - currentTotalBpi).toFixed(2),
                })}
              </Text>
            </DashCard>
          </Flex>
        )}
      </Flex>
    );
  }

  return (
    <Flex direction="col" gap={3}>
      {autoAdjustmentNote && (
        <Box asChild pad="md">
          <Notice tone="primary">
            <Text as="p" tone="primary">
              {autoAdjustmentNote}
              {originalTargetTotalBpi !== undefined && (
                <Text ml={1} tone="muted">
                  （
                  {tFormat("optimizer.summary.originalTarget", {
                    bpi: originalTargetTotalBpi.toFixed(2),
                  })}
                  ）
                </Text>
              )}
            </Text>
          </Notice>
        </Box>
      )}
      <Flex asChild direction="col" gap={4}>
        <DashCard padding="md">
          <Flex align="center" gap={2} wrap="wrap">
            <BpiChip bpi={currentTotalBpi} />
            <Box as={ArrowRight} h={4} w={4} tone="muted" shrink={0} />
            <BpiChip bpi={finalBpi} />
            {finalBpi >= targetTotalBpi ? (
              <Box
                asChild
                bg="bpim-success/20"
                textStyle="body"
                tone="success"
                borderColor="bpim-success/30"
              >
                <Badge>{t("optimizer.summary.achieved")}</Badge>
              </Box>
            ) : (
              <Box
                asChild
                borderColor="bpim-warning/50"
                textStyle="body"
                tone="warning"
              >
                <Badge variant="outline">
                  {tFormat("optimizer.summary.remaining", {
                    diff: (targetTotalBpi - finalBpi).toFixed(2),
                  })}
                </Badge>
              </Box>
            )}
          </Flex>
          <Text as="p" textStyle="body" tone="muted">
            {tFormat("optimizer.summary.bpiGain", {
              count: steps.length,
              gain: (finalBpi - currentTotalBpi).toFixed(2),
            })}
          </Text>
        </DashCard>
      </Flex>
    </Flex>
  );
};

export default OptimizationSummary;
