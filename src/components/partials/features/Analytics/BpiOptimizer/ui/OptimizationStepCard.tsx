import { Pencil, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OptimizationStep } from "@/types/bpi-optimizer";
import BpiChangeChips from "./BpiChangeChips";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { RADAR_LABELS } from "./shared";
import { DjRankLabels } from "@/components/ui/complex/iidx/score-row/score-row";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

const OptimizationStepCard = ({
  step,
  maxGain,
  onEdit,
  onRemove,
}: {
  step: OptimizationStep;
  maxGain: number;
  /** 指定すると曲名の右側にランク数字の代わりに編集・削除ボタンを出す（目標曲編集用） */
  onEdit?: () => void;
  onRemove?: () => void;
}) => {
  const { t } = useTranslation();
  const impactWidth = Math.min(100, (step.bpiGain / maxGain) * 100);

  return (
    <Flex asChild group direction="col" gap={4}>
      <DashCard padding="md">
        <Flex align="start" justify="between" gap={4}>
          <Flex gap={3} minW={0}>
            {onEdit || onRemove ? (
              <Flex shrink={0} align="start" gap={1}>
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onEdit}
                    aria-label={t("common.edit")}
                  >
                    <Box as={Pencil} h={3.5} w={3.5} />
                  </Button>
                )}
                {onRemove && (
                  <Button
                    variant="ghostDanger"
                    size="icon-sm"
                    onClick={onRemove}
                    aria-label={t("common.delete")}
                  >
                    <Box as={Trash2} h={3.5} w={3.5} />
                  </Button>
                )}
              </Flex>
            ) : (
              <Surface
                display="flex"
                variant="sunken"
                h={10}
                w={10}
                align="center"
                justify="center"
                shrink={0}
                textStyle="strong"
                tone="muted"
              >
                {step.rank}
              </Surface>
            )}
            <Flex minW={0} direction="col" gap={1}>
              <Text as="h3" textStyle="heading" tone="default" truncate>
                {step.title}
              </Text>
              <Flex align="center" gap={2}>
                <DifficultyChip difficulty={step.difficulty} shape="label">
                  {step.difficulty.charAt(0)}
                </DifficultyChip>
                {step.radarCategory && (
                  <Surface
                    as="span"
                    variant="sunken"
                    padding="sm"
                    shape="pill"
                    textStyle="bodyStrong"
                    tone="muted"
                  >
                    {RADAR_LABELS[step.radarCategory]}
                  </Surface>
                )}
                {step.isRadarStrength && (
                  <Box asChild h={4}>
                    <Badge variant="warning">
                      <Box as={Star} h={2} w={2} fill="bpim-warning" />{" "}
                      {t("optimizer.step.mightBeStrong")}
                    </Badge>
                  </Box>
                )}
              </Flex>
            </Flex>
          </Flex>

          <Box textAlign="right" shrink={0}>
            <Box textStyle="bodyStrong" tone="primary">
              {t("optimizer.step.currentLabel")} +{step.exScoreGap}
            </Box>
            <Box textStyle="bodyStrong" tone="muted">
              {t("optimizer.step.targetLabel")}: {step.toExScore}
            </Box>
            <Flex justify="end" gap={2}>
              <DjRankLabels
                exScore={step.toExScore}
                maxScore={step.notes * 2}
              />
            </Flex>
          </Box>
        </Flex>

        <Flex direction="col" gap={1.5}>
          <Flex justify="between" align="end">
            <Text textStyle="label" tone="muted">
              {t("optimizer.step.impact")}
            </Text>
            <Text textStyle="bodyStrong" numeric tone="primary">
              +{step.bpiGain.toFixed(2)}
            </Text>
          </Flex>
          <Surface
            variant="sunken"
            shape="pill"
            h={1.5}
            w="full"
            overflow="hidden"
          >
            <Swatch
              paint="primary"
              shape="square"
              h="full"
              style={{ width: `${impactWidth}%` }}
            />
          </Surface>
        </Flex>
        <Flex align="center" justify="between" padT="sm" rule="top">
          <Flex direction="col" gap={1}>
            <Text textStyle="label" tone="muted">
              {t("optimizer.step.bpiChange")}
            </Text>
            <Flex align="center" gap={2}>
              <BpiChangeChips fromBpi={step.fromBpi} toBpi={step.toBpi} />
              <Text textStyle="bodyStrong" tone="primary" ml={1}>
                (+{(step.toBpi - step.fromBpi).toFixed(1)})
              </Text>
            </Flex>
          </Flex>

          <Flex gap={1} textAlign="right" direction="col" justify="end">
            <Text textStyle="label" tone="muted">
              {t("optimizer.step.totalBpiAfter")}
            </Text>
            <Box textStyle="heading" numeric tone="default">
              {step.cumulativeTotalBpi.toFixed(2)}
            </Box>
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
};

export default OptimizationStepCard;
