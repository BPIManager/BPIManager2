import { ArrowLeft, CircleDashed, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  OptimizationResult,
  OptimizationStep,
} from "@/types/bpi-optimizer";
import { BpiJourneyBar } from "@/components/partials/common/OptimizerGoalCard";
import { useTranslation } from "@/hooks/common/useTranslation";
import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import OptimizationStepCard from "../OptimizationStepCard";
import SongTargetModal from "./SongTargetModal";
import type { CustomGoalTargetInput } from "./SongTargetModal/types";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface CustomGoalCreatorUiProps {
  targets: CustomGoalTargetInput[];
  currentScores: Map<number, number | null>;
  /** 編集モード（保存済み目標の編集）では、作成方法選択に戻る導線を隠す */
  isEditing?: boolean;
  onBack: () => void;
  onAddClick: () => void;
  onEditClick: (index: number) => void;
  onRemove: (index: number) => void;
  isModalOpen: boolean;
  editingTarget?: CustomGoalTargetInput;
  onModalClose: () => void;
  onModalConfirm: (target: CustomGoalTargetInput) => void;
  preview: OptimizationResult | null;
  isPreviewLoading: boolean;
  previewError?: boolean;
}

const TargetRow = ({
  target,
  step,
  maxGain,
  onEdit,
  onRemove,
}: {
  target: CustomGoalTargetInput;
  step?: OptimizationStep;
  maxGain: number;
  onEdit: () => void;
  onRemove: () => void;
}) => {
  const { t } = useTranslation();
  if (!step) {
    return (
      <Inline
        gap="md"
        align="center"
        justify="between"
        radius="prominent"
        border="default"
        surface="base"
        padding="xl"
      >
        <Inline gap="md" align="center" minWidth="0">
          <DifficultyBadge difficulty={target.difficulty} />
          <Text variant="strong" truncate>
            {target.title}
          </Text>
        </Inline>
        <Inline gap="xs" align="center" noShrink>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            aria-label={t("common.edit")}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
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
        </Inline>
      </Inline>
    );
  }

  return (
    <OptimizationStepCard
      step={step}
      maxGain={maxGain}
      onEdit={onEdit}
      onRemove={onRemove}
    />
  );
};

const CustomGoalCreatorUi = ({
  targets,
  currentScores,
  isEditing,
  onBack,
  onAddClick,
  onEditClick,
  onRemove,
  isModalOpen,
  editingTarget,
  onModalClose,
  onModalConfirm,
  preview,
  isPreviewLoading,
  previewError,
}: CustomGoalCreatorUiProps) => {
  const { t } = useTranslation();
  const maxGain =
    preview && preview.steps.length > 0
      ? Math.max(...preview.steps.map((s) => s.bpiGain), 0.01)
      : 0.01;

  return (
    <Stack gap="xl">
      {!isEditing && (
        <Button
          variant="unstyled"
          onClick={onBack}
          self="start"
          textSize="xs"
          foreground="muted"
          hoverForeground="text"
          display="flex"
          align="center"
          gap="xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("optimizer.customGoal.backToSelect")}
        </Button>
      )}

      <Stack gap="md">
        {targets.length === 0 && (
          <Text
            paddingY="4xl"
            className="rounded-xl border border-dashed border-bpim-border"
            variant="inherit"
            as="p"
            size="xs"
            color="subtle"
            align="center"
          >
            {t("optimizer.customGoal.empty")}
          </Text>
        )}
        {targets.map((target, index) => (
          <TargetRow
            key={`${target.songId}-${index}`}
            target={target}
            step={preview?.steps[index]}
            maxGain={maxGain}
            onEdit={() => onEditClick(index)}
            onRemove={() => onRemove(index)}
          />
        ))}
      </Stack>

      <Button variant="outline" onClick={onAddClick} fullWidth>
        <Plus className="h-4 w-4" />
        {t("optimizer.customGoal.addSong")}
      </Button>

      {targets.length > 0 && (
        <Stack
          gap="lg"
          radius="card"
          border="default"
          surface="base"
          padding="xl"
        >
          <Text as="p" variant="muted-strong-small">
            {t("optimizer.customGoal.bpiImpact")}
          </Text>
          {previewError ? (
            <Text variant="inherit" as="p" size="xs" color="danger">
              {t("optimizer.customGoal.previewFailed")}
            </Text>
          ) : isPreviewLoading || !preview ? (
            <Inline foreground="muted" gap="md" align="center">
              <CircleDashed className="h-4 w-4 animate-spin" />
              <Text variant="inherit" size="xs">
                {t("optimizer.customGoal.calculating")}
              </Text>
            </Inline>
          ) : (
            <BpiJourneyBar
              current={preview.currentTotalBpi}
              to={preview.targetTotalBpi}
              showAchievedState={false}
            />
          )}
        </Stack>
      )}

      <SongTargetModal
        isOpen={isModalOpen}
        onClose={onModalClose}
        onConfirm={onModalConfirm}
        initialTarget={editingTarget}
        currentScores={currentScores}
      />
    </Stack>
  );
};

export default CustomGoalCreatorUi;
