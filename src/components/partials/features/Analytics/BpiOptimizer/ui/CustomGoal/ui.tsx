import { ArrowLeft, CircleDashed, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  OptimizationResult,
  OptimizationStep,
} from "@/types/bpi-optimizer";
import { BpiJourneyBar } from "@/components/partials/common/OptimizerGoalCard";
import { useTranslation } from "@/hooks/common/useTranslation";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import OptimizationStepCard from "../OptimizationStepCard";
import SongTargetModal from "./SongTargetModal";
import type { CustomGoalTargetInput } from "./SongTargetModal/types";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
      <Flex asChild align="center" justify="between" gap={2}>
        <DashCard padding="md">
          <Flex minW={0} align="center" gap={2}>
            <DifficultyChip difficulty={target.difficulty} shape="label">
              {target.difficulty.charAt(0)}
            </DifficultyChip>
            <Text truncate textStyle="heading" tone="default">
              {target.title}
            </Text>
          </Flex>
          <Flex shrink={0} align="center" gap={1}>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onEdit}
              aria-label={t("common.edit")}
            >
              <Box as={Pencil} h={3.5} w={3.5} />
            </Button>
            <Button
              variant="ghostDanger"
              size="icon-sm"
              onClick={onRemove}
              aria-label={t("common.delete")}
            >
              <Box as={Trash2} h={3.5} w={3.5} />
            </Button>
          </Flex>
        </DashCard>
      </Flex>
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

  // 行とプレビューは songId で突き合わせる（削除済みの曲は steps から除かれ、番号がずれるため）
  const stepBySongId = new Map(preview?.steps.map((s) => [s.songId, s]));

  return (
    <Flex direction="col" gap={4}>
      {!isEditing && (
        <TextLink
          variant="quiet"
          as="button"
          onClick={onBack}
          align="center"
          gap={1}
          self="start"
          textStyle="body"
          tone="muted"
        >
          <Box as={ArrowLeft} h={3.5} w={3.5} />
          {t("optimizer.customGoal.backToSelect")}
        </TextLink>
      )}

      <Flex direction="col" gap={2}>
        {targets.length === 0 && (
          <Surface
            as="p"
            variant="dashed"
            padY="2xl"
            textAlign="center"
            textStyle="body"
            tone="subtle"
          >
            {t("optimizer.customGoal.empty")}
          </Surface>
        )}
        {targets.map((target, index) => (
          <TargetRow
            key={`${target.songId}-${index}`}
            target={target}
            step={stepBySongId.get(target.songId)}
            maxGain={maxGain}
            onEdit={() => onEditClick(index)}
            onRemove={() => onRemove(index)}
          />
        ))}
      </Flex>

      <Box asChild w="full" gap={1.5}>
        <Button variant="outline" onClick={onAddClick}>
          <Box as={Plus} h={4} w={4} />
          {t("optimizer.customGoal.addSong")}
        </Button>
      </Box>

      {targets.length > 0 && (
        <Flex asChild direction="col" gap={3}>
          <DashCard padding="md">
            <Text as="p" textStyle="bodyStrong" tone="muted">
              {t("optimizer.customGoal.bpiImpact")}
            </Text>
            {previewError ? (
              <Text as="p" textStyle="body" tone="danger">
                {t("optimizer.customGoal.previewFailed")}
              </Text>
            ) : isPreviewLoading || !preview ? (
              <Flex align="center" gap={2} tone="muted">
                <InlineSpinner icon={CircleDashed} />
                <Text textStyle="body">
                  {t("optimizer.customGoal.calculating")}
                </Text>
              </Flex>
            ) : (
              <BpiJourneyBar
                current={preview.currentTotalBpi}
                to={preview.targetTotalBpi}
                showAchievedState={false}
              />
            )}
          </DashCard>
        </Flex>
      )}

      <SongTargetModal
        isOpen={isModalOpen}
        onClose={onModalClose}
        onConfirm={onModalConfirm}
        initialTarget={editingTarget}
        currentScores={currentScores}
      />
    </Flex>
  );
};

export default CustomGoalCreatorUi;
