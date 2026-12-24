import { useState, type ReactNode } from "react";
import { useRouter } from "next/router";
import {
  CircleDashed,
  Trash2,
  Pencil,
  ChevronRight,
  ListChecks,
  Target,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import {
  AchievedBadge,
  SongStatusBar,
} from "@/components/partials/common/OptimizerGoalCard/GoalCard";
import { GoalName } from "@/components/partials/common/OptimizerGoalCard/GoalName";
import { GoalMeta } from "@/components/partials/common/OptimizerGoalCard/GoalMeta";
import {
  buildStepProgress,
  countAchievedGoals,
  isAllGoalsAchieved,
} from "@/utils/goals/progress";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import OptimizerIntro from "./OptimizerIntro";
import { clickableProps } from "@/utils/common/clickableProps";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Surface from "@/components/ui/complex/layout/surface/surface";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

type StatusFilter = "all" | "unachieved" | "achieved";
const STATUS_FILTERS: StatusFilter[] = ["all", "unachieved", "achieved"];
const STATUS_FILTER_ICONS: Record<StatusFilter, LucideIcon> = {
  all: ListChecks,
  unachieved: Target,
  achieved: CheckCircle2,
};

const SavedMemoList = ({
  memos,
  currentScores,
  currentBpis,
  onDelete,
  isDeletingId,
  onEdit,
  isEditLoadingId,
  headerAction,
}: {
  memos: OptimizeMemoResponse[];
  currentScores: Map<number, number | null>;
  currentBpis: Map<number, number | null>;
  onDelete: (id: string) => void;
  isDeletingId: string | null;
  onEdit: (memo: OptimizeMemoResponse) => void;
  isEditLoadingId?: string | null;
  /** 一覧上部、ステータスタブの下に右寄せで表示するアクション（「新規作成」ボタン等） */
  headerAction?: ReactNode;
}) => {
  const { t, tFormat } = useTranslation();
  const router = useRouter();
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const visibleGoals = memos
    .map((memo) => {
      const steps = buildStepProgress(memo, currentScores, currentBpis);
      return { memo, steps, isAchieved: isAllGoalsAchieved(steps) };
    })
    .filter(
      ({ isAchieved }) =>
        statusFilter === "all" || isAchieved === (statusFilter === "achieved"),
    );

  return (
    <Flex minW={0} direction="col" gap={3}>
      <SegmentedControl
        fullWidth
        label={t("optimizer.memo.statusFilter.all")}
        value={statusFilter}
        onChange={setStatusFilter}
        options={STATUS_FILTERS.map((filter) => ({
          value: filter,
          label: t(`optimizer.memo.statusFilter.${filter}`),
          icon: STATUS_FILTER_ICONS[filter],
        }))}
      />
      {headerAction && <Flex justify="end">{headerAction}</Flex>}

      <Flex w="full" direction="col" gap={2}>
        {memos.length > 0 && visibleGoals.length === 0 && (
          <Surface
            textStyle="body"
            tone="subtle"
            textAlign="center"
            as="p"
            variant="dashed"
            padding="xl"
          >
            {t("optimizer.memo.noMatch")}
          </Surface>
        )}
        {memos.length === 0 && <OptimizerIntro />}
        {visibleGoals.map(({ memo, steps, isAchieved }) => (
          <DashCard
            key={memo.reportId}
            {...clickableProps(() =>
              router.push(`/optimizer/${memo.reportId}`),
            )}
            gap={3}
            hue="goal"
            padding="md"
            interactive
          >
            <Flex align="center" gap={2}>
              <GoalName memo={memo} />
              <Flex ml="auto" shrink={0} align="center" gap={1}>
                {isAchieved && <AchievedBadge />}
                <Box asChild h={7} w={7} tone="muted">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(memo);
                    }}
                    aria-label={t("common.edit")}
                    disabled={isEditLoadingId === memo.reportId}
                  >
                    {isEditLoadingId === memo.reportId ? (
                      <InlineSpinner icon={CircleDashed} size="sm" />
                    ) : (
                      <Box as={Pencil} h={3.5} w={3.5} />
                    )}
                  </Button>
                </Box>
                <Box asChild h={7} w={7}>
                  <Button
                    variant="ghostDanger"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTargetId(memo.reportId);
                    }}
                    aria-label={t("common.delete")}
                    disabled={isDeletingId === memo.reportId}
                  >
                    {isDeletingId === memo.reportId ? (
                      <InlineSpinner icon={CircleDashed} size="sm" />
                    ) : (
                      <Box as={Trash2} h={3.5} w={3.5} />
                    )}
                  </Button>
                </Box>
                <Box as={ChevronRight} h={4} w={4} tone="muted" />
              </Flex>
            </Flex>

            {steps.length > 0 ? (
              <Flex direction="col" gap={2}>
                <Flex align="end" justify="between" gap={2}>
                  <Flex align="baseline" gap={1} numeric>
                    <Text textStyle="title" tone="primary">
                      {countAchievedGoals(steps)}
                    </Text>
                    <Text textStyle="bodyStrong" tone="muted">
                      {tFormat("dashboard.figure.goalsOf", {
                        total: steps.length,
                      })}
                    </Text>
                  </Flex>
                  <GoalMeta memo={memo} />
                </Flex>
                <SongStatusBar steps={steps} />
              </Flex>
            ) : (
              <GoalMeta memo={memo} />
            )}
          </DashCard>
        ))}
      </Flex>

      <ActionConfirmDialog
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) onDelete(deleteTargetId);
          setDeleteTargetId(null);
        }}
        title={t("optimizer.memo.deleteTitle")}
        description={t("optimizer.memo.deleteDesc")}
        confirmLabel={t("optimizer.memo.deleteConfirm")}
        isDestructive
      />
    </Flex>
  );
};

export default SavedMemoList;
