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
          <Text
            as="p"
            fontSize="xs"
            textAlign="center"
            py={8}
            color="bpim-subtle"
            border
            borderStyle="dashed"
            borderColor="bpim-border"
            rounded="lg"
          >
            {t("optimizer.memo.noMatch")}
          </Text>
        )}
        {memos.length === 0 && <OptimizerIntro />}
        {visibleGoals.map(({ memo, steps, isAchieved }) => (
          <Flex
            key={memo.reportId}
            {...clickableProps(() =>
              router.push(`/optimizer/${memo.reportId}`),
            )}
            cursor="pointer"
            direction="col"
            gap={2}
            rounded="lg"
            border
            borderColor="bpim-border"
            bg="bpim-bg"
            p={3}
            transition="colors"
            _hover={{ borderColor: "bpim-primary/40" }}
          >
            <Flex align="center" gap={2}>
              <GoalMeta memo={memo} />
              <Flex ml="auto" shrink={0} align="center" gap={1}>
                {isAchieved && <AchievedBadge />}
                <Box
                  asChild
                  h={7}
                  w={7}
                  color="bpim-muted"
                  _hover={{ color: "bpim-primary", bg: "bpim-primary/10" }}
                >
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
                      <Box as={CircleDashed} h={3.5} w={3.5} animate="spin" />
                    ) : (
                      <Box as={Pencil} h={3.5} w={3.5} />
                    )}
                  </Button>
                </Box>
                <Box
                  asChild
                  h={7}
                  w={7}
                  color="bpim-muted"
                  _hover={{ color: "bpim-danger", bg: "bpim-danger/10" }}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTargetId(memo.reportId);
                    }}
                    aria-label={t("common.delete")}
                    disabled={isDeletingId === memo.reportId}
                  >
                    {isDeletingId === memo.reportId ? (
                      <Box as={CircleDashed} h={3.5} w={3.5} animate="spin" />
                    ) : (
                      <Box as={Trash2} h={3.5} w={3.5} />
                    )}
                  </Button>
                </Box>
                <Box as={ChevronRight} h={4} w={4} color="bpim-muted" />
              </Flex>
            </Flex>

            {steps.length > 0 && (
              <Flex align="center" gap={2}>
                <Text
                  shrink={0}
                  fontFamily="mono"
                  fontSize="xs"
                  fontWeight="bold"
                  color="bpim-muted"
                >
                  {tFormat("optimizer.bpiJourney.songsAchieved", {
                    achieved: countAchievedGoals(steps),
                    total: steps.length,
                  })}
                </Text>
                <Box minW={0} flex={1}>
                  <SongStatusBar steps={steps} />
                </Box>
              </Flex>
            )}
          </Flex>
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
