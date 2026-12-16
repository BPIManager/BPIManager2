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
import ActionConfirmDialog from "@/components/ui/complex/action-confirm-dialog";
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
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 gap-1 rounded-lg bg-bpim-overlay/30 p-1">
        {STATUS_FILTERS.map((filter) => {
          const Icon = STATUS_FILTER_ICONS[filter];
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 truncate rounded-md py-1.5 text-xs font-bold transition-colors",
                statusFilter === filter
                  ? "bg-bpim-primary text-white"
                  : "text-bpim-muted hover:text-bpim-text",
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {t(`optimizer.memo.statusFilter.${filter}`)}
            </button>
          );
        })}
      </div>
      {headerAction && <div className="flex justify-end">{headerAction}</div>}

      <div className="flex w-full flex-col gap-2">
        {memos.length > 0 && visibleGoals.length === 0 && (
          <p className="text-xs text-center py-8 text-bpim-subtle border border-dashed border-bpim-border rounded-lg">
            {t("optimizer.memo.noMatch")}
          </p>
        )}
        {memos.length === 0 && <OptimizerIntro />}
        {visibleGoals.map(({ memo, steps, isAchieved }) => (
          <div
            key={memo.reportId}
            {...clickableProps(() => router.push(`/optimizer/${memo.reportId}`))}
            className="flex cursor-pointer flex-col gap-2 rounded-lg border border-bpim-border bg-bpim-bg p-3 transition-colors hover:border-bpim-primary/40"
          >
            <div className="flex items-center gap-2">
              <GoalMeta memo={memo} />
              <div className="ml-auto flex shrink-0 items-center gap-1">
                {isAchieved && <AchievedBadge />}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-bpim-muted hover:text-bpim-primary hover:bg-bpim-primary/10"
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
                  className="h-7 w-7 text-bpim-muted hover:text-bpim-danger hover:bg-bpim-danger/10"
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
              </div>
            </div>

            {steps.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="shrink-0 font-mono text-[11px] font-bold text-bpim-muted">
                  {tFormat("optimizer.bpiJourney.songsAchieved", {
                    achieved: countAchievedGoals(steps),
                    total: steps.length,
                  })}
                </span>
                <div className="min-w-0 flex-1">
                  <SongStatusBar steps={steps} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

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
    </div>
  );
};

export default SavedMemoList;
