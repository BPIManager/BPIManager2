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
import { cn } from "@/lib/utils";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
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
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <Stack gap="lg" minWidth="0">
      <Inline
        background="overlay-faint"
        gap="xs"
        align="stretch"
        minWidth="0"
        radius="lg"
        padding="xs"
      >
        {STATUS_FILTERS.map((filter) => {
          const Icon = STATUS_FILTER_ICONS[filter];
          return (
            <Button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              display={"flex"}
              grow={true}
              align={"center"}
              justify={"center"}
              gap={"sm"}
              truncate={true}
              radius={"md"}
              paddingY={"sm"}
              textSize={"xs"}
              textWeight={"bold"}
              transition={"colors"}
              background={statusFilter === filter ? "primary" : undefined}
              foreground={
                !(statusFilter === filter)
                  ? "muted"
                  : statusFilter === filter
                    ? "white"
                    : undefined
              }
              hoverForeground={!(statusFilter === filter) ? "text" : undefined}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {t(`optimizer.memo.statusFilter.${filter}`)}
            </Button>
          );
        })}
      </Inline>
      {headerAction && (
        <Inline gap="none" align="stretch" justify="end">
          {headerAction}
        </Inline>
      )}

      <Stack gap="md" fullWidth>
        {memos.length > 0 && visibleGoals.length === 0 && (
          <Text
            paddingY="4xl"
            className="border border-dashed border-bpim-border rounded-lg"
            variant="inherit"
            as="p"
            size="xs"
            color="subtle"
            align="center"
          >
            {t("optimizer.memo.noMatch")}
          </Text>
        )}
        {memos.length === 0 && <OptimizerIntro />}
        {visibleGoals.map(({ memo, steps, isAchieved }) => (
          <Stack
            key={memo.reportId}
            {...clickableProps(() =>
              router.push(`/optimizer/${memo.reportId}`),
            )}
            cursor="pointer"
            transition="colors"
            hoverBorderColor="primary-soft"
            gap="md"
            radius="lg"
            border="default"
            surface="background"
            padding="lg"
          >
            <Inline gap="md" align="center">
              <GoalMeta memo={memo} />
              <Inline marginLeft="auto" gap="xs" align="center" noShrink>
                {isAchieved && <AchievedBadge />}
                <Button
                  variant="ghost"
                  size="icon"
                  foreground="muted"
                  hoverForeground="primary"
                  hoverBackground="primary-soft"
                  height="7"
                  width="7"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(memo);
                  }}
                  aria-label={t("common.edit")}
                  disabled={isEditLoadingId === memo.reportId}
                >
                  {isEditLoadingId === memo.reportId ? (
                    <CircleDashed className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Pencil className="h-3.5 w-3.5" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  foreground="muted"
                  hoverForeground="danger"
                  hoverBackground="danger-soft"
                  height="7"
                  width="7"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTargetId(memo.reportId);
                  }}
                  aria-label={t("common.delete")}
                  disabled={isDeletingId === memo.reportId}
                >
                  {isDeletingId === memo.reportId ? (
                    <CircleDashed className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </Button>
                <ChevronRight className="h-4 w-4 text-bpim-muted" />
              </Inline>
            </Inline>

            {steps.length > 0 && (
              <Inline gap="md" align="center">
                <Text
                  variant="inherit"
                  size="11px"
                  weight="bold"
                  color="muted"
                  family="mono"
                  noShrink
                >
                  {tFormat("optimizer.bpiJourney.songsAchieved", {
                    achieved: countAchievedGoals(steps),
                    total: steps.length,
                  })}
                </Text>
                <div className="min-w-0 flex-1">
                  <SongStatusBar steps={steps} />
                </div>
              </Inline>
            )}
          </Stack>
        ))}
      </Stack>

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
    </Stack>
  );
};

export default SavedMemoList;
