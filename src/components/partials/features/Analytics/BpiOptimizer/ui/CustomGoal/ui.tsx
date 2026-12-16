import { ArrowLeft, CircleDashed, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  OptimizationResult,
  OptimizationStep,
} from "@/types/bpi-optimizer";
import { BpiJourneyBar } from "@/components/partials/common/OptimizerGoalCard";
import { useTranslation } from "@/hooks/common/useTranslation";
import DifficultyBadge from "../DifficultyBadge";
import OptimizationStepCard from "../OptimizationStepCard";
import SongTargetModal from "./SongTargetModal";
import type { CustomGoalTargetInput } from "./SongTargetModal/types";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Flex asChild align="center" justify="between" gap={2} p={4}>
        <DashCard>
          <Flex minW={0} align="center" gap={2}>
            <DifficultyBadge difficulty={target.difficulty} />
            <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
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
            <Box
              asChild
              color="bpim-muted"
              _hover={{ color: "bpim-danger", bg: "bpim-danger/10" }}
            >
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onRemove}
                aria-label={t("common.delete")}
              >
                <Box as={Trash2} h={3.5} w={3.5} />
              </Button>
            </Box>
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

  return (
    <Flex direction="col" gap={4}>
      {!isEditing && (
        <Flex
          as="button"
          onClick={onBack}
          align="center"
          gap={1}
          self="start"
          fontSize="xs"
          color="bpim-muted"
          _hover={{ color: "bpim-text" }}
        >
          <Box as={ArrowLeft} h={3.5} w={3.5} />
          {t("optimizer.customGoal.backToSelect")}
        </Flex>
      )}

      <Flex direction="col" gap={2}>
        {targets.length === 0 && (
          <Text
            as="p"
            rounded="xl"
            border
            borderStyle="dashed"
            borderColor="bpim-border"
            py={8}
            textAlign="center"
            fontSize="xs"
            color="bpim-subtle"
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
      </Flex>

      <Box asChild w="full" gap={1.5}>
        <Button variant="outline" onClick={onAddClick}>
          <Box as={Plus} h={4} w={4} />
          {t("optimizer.customGoal.addSong")}
        </Button>
      </Box>

      {targets.length > 0 && (
        <Flex asChild p={4} direction="col" gap={3}>
          <DashCard>
            <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-muted">
              {t("optimizer.customGoal.bpiImpact")}
            </Text>
            {previewError ? (
              <Text as="p" fontSize="xs" color="bpim-danger">
                {t("optimizer.customGoal.previewFailed")}
              </Text>
            ) : isPreviewLoading || !preview ? (
              <Flex align="center" gap={2} color="bpim-muted">
                <Box as={CircleDashed} h={4} w={4} animate="spin" />
                <Text fontSize="xs">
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
