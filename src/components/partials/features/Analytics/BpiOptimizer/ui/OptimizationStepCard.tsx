import { Pencil, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OptimizationStep } from "@/types/bpi-optimizer";
import BpiChangeChips from "./BpiChangeChips";
import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack
      group
      transition="all"
      gap="lg"
      radius="prominent"
      border="default"
      surface="base"
      padding="xl"
    >
      <Inline gap="xl" align="start" justify="between">
        <Inline gap="lg" align="stretch" minWidth="0">
          {onEdit || onRemove ? (
            <Inline gap="xs" align="start" noShrink>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onEdit}
                  aria-label={t("common.edit")}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
              {onRemove && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  foreground="muted"
                  hoverForeground="danger"
                  hoverBackground="danger-soft"
                  onClick={onRemove}
                  aria-label={t("common.delete")}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </Inline>
          ) : (
            <Inline
              height="10"
              width="10"
              transition="colors"
              textWeight="black"
              foreground="muted"
              gap="none"
              align="center"
              justify="center"
              radius="card"
              surface="background"
              noShrink
              border="default"
            >
              {step.rank}
            </Inline>
          )}
          <Stack gap="xs" minWidth="0">
            <Text
              variant="inherit"
              as="h3"
              size="sm"
              weight="black"
              color="text"
              leading="tight"
              truncate
            >
              {step.title}
            </Text>
            <Inline gap="md" align="center">
              <DifficultyBadge difficulty={step.difficulty} />
              {step.radarCategory && (
                <Text
                  paddingX="md"
                  paddingY="micro"
                  className="bg-bpim-bg rounded-full border border-bpim-border"
                  variant="inherit"
                  size="xs"
                  weight="bold"
                  color="subtle"
                >
                  {RADAR_LABELS[step.radarCategory]}
                </Text>
              )}
              {step.isRadarStrength && (
                <Badge className="bg-bpim-warning/15 text-bpim-warning border-bpim-warning/30 text-xs h-4">
                  <Star className="h-2 w-2 mr-1 fill-bpim-warning" />{" "}
                  {t("optimizer.step.mightBeStrong")}
                </Badge>
              )}
            </Inline>
          </Stack>
        </Inline>

        <div className="text-right shrink-0">
          <Text
            as="div"
            variant="inherit"
            size="xs"
            weight="black"
            color="primary"
          >
            EX +{step.exScoreGap}
          </Text>
          <Text as="div" variant="muted-strong-small">
            {t("optimizer.step.targetLabel")}: {step.toExScore}
          </Text>
        </div>
      </Inline>

      <Stack asChild gap="sm">
        <div>
          <Inline gap="none" align="end" justify="between">
            <Text
              variant="inherit"
              size="xs"
              weight="black"
              color="subtle"
              tracking="widest"
              transform="uppercase"
            >
              {t("optimizer.step.impact")}
            </Text>
            <Text
              variant="inherit"
              size="xs"
              weight="bold"
              color="primary"
              family="mono"
            >
              +{step.bpiGain.toFixed(2)}
            </Text>
          </Inline>
          <div className="h-1.5 w-full bg-bpim-bg rounded-full overflow-hidden border border-bpim-border/50">
            <div
              className="h-full bg-linear-to-r from-bpim-primary/50 to-bpim-primary transition-all duration-1000"
              style={{ width: `${impactWidth}%` }}
            />
          </div>
        </div>
      </Stack>
      <Inline
        borderSide="top"
        paddingTop="md"
        borderColor="muted"
        gap="none"
        align="center"
        justify="between"
      >
        <Stack gap="xs">
          <Text
            variant="inherit"
            size="xs"
            weight="black"
            color="subtle"
            leading="none"
            tracking="widest"
            transform="uppercase"
          >
            {t("optimizer.step.bpiChange")}
          </Text>
          <Inline gap="md" align="center">
            <BpiChangeChips fromBpi={step.fromBpi} toBpi={step.toBpi} />
            <Text
              variant="inherit"
              size="xs"
              weight="bold"
              color="primary"
              marginStart="xs"
            >
              (+{(step.toBpi - step.fromBpi).toFixed(1)})
            </Text>
          </Inline>
        </Stack>

        <Stack gap="none" justify="end" textAlign="right">
          <Text
            variant="inherit"
            size="xs"
            weight="black"
            color="subtle"
            leading="none"
            tracking="widest"
            transform="uppercase"
          >
            {t("optimizer.step.totalBpiAfter")}
          </Text>
          <Text
            as="div"
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
            leading="tight"
            marginTop="xs"
          >
            {step.cumulativeTotalBpi.toFixed(2)}
          </Text>
        </Stack>
      </Inline>
    </Stack>
  );
};

export default OptimizationStepCard;
