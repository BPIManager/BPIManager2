import NextLink from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Target,
  Sparkles,
  ArrowUpRight,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DIFF_COLORS } from "@/constants/theme/difficultyColors";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  buildStepProgress,
  goalProgressPct,
  isGoalAchieved,
  remainingScoreToGoal,
} from "@/utils/goals/progress";
import {
  sortStepsByOrder,
  STEP_SORT_ORDERS,
  type StepSortOrder,
} from "@/utils/goals/sort";
import { useTranslation } from "@/hooks/common/useTranslation";
import OptimizerProgressSkeleton from "./skeleton";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface OptimizerProgressCardProps {
  isLoading: boolean;
  memos?: OptimizeMemoResponse[];
  currentScores: Map<number, number | null>;
  currentBpis: Map<number, number | null>;
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  sortOrder: StepSortOrder;
  onSortOrderChange: (order: StepSortOrder) => void;
}

const StepProgressRow = ({
  step,
  href,
}: {
  step: GoalSongStep;
  href: string;
}) => {
  const { t, tFormat } = useTranslation();
  const current = step.currentExScore;
  const isAchieved = isGoalAchieved(step);
  const pct = goalProgressPct(step);
  const remaining = remainingScoreToGoal(step);

  return (
    <NextLink
      href={href}
      className="flex cursor-pointer flex-col gap-1 rounded-lg text-left transition-opacity hover:opacity-80"
    >
      <Inline gap="md" align="center" justify="between">
        <Inline gap="sm" align="center" minWidth="0">
          <Text
            variant="inherit"
            as="span"
            className={cn(
              "shrink-0 rounded px-1 py-0.5 text-[10px] font-black text-white",
              DIFF_COLORS[step.difficulty],
            )}
          >
            {step.difficulty.charAt(0)}
          </Text>
          <Text grow variant="strong-small" minWidth="0" truncate>
            {step.title}
          </Text>
        </Inline>
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "shrink-0 font-mono text-[11px] font-bold",
            isAchieved ? "text-bpim-success" : "text-bpim-muted",
          )}
        >
          {isAchieved
            ? t("dashboard.optimizerProgress.achieved")
            : current == null
              ? tFormat("dashboard.optimizerProgress.remainingUnplayed", {
                  diff: remaining,
                })
              : tFormat("dashboard.optimizerProgress.remaining", {
                  diff: remaining,
                })}
        </Text>
      </Inline>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-bpim-muted/15">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isAchieved ? "bg-bpim-success" : "bg-bpim-primary",
          )}
          style={{ width: `${Math.max(pct, 3)}%` }}
        />
      </div>
    </NextLink>
  );
};

const OptimizerProgressEmpty = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <Text variant="inherit" size="sm" weight="bold" color="muted">
        {t("dashboard.optimizerProgress.title")}
      </Text>
      <Stack gap="lg" align="center" paddingY="3xl" textAlign="center">
        <Inline
          height="12"
          width="12"
          background="primary-soft"
          foreground="primary"
          gap="none"
          align="center"
          justify="center"
          radius="full"
        >
          <Target className="h-6 w-6" />
        </Inline>
        <Stack gap="xs">
          <Text variant="strong">
            {t("dashboard.optimizerProgress.emptyTitle")}
          </Text>
          <Text maxWidth="xs" variant="supporting-relaxed">
            {t("dashboard.optimizerProgress.emptyDesc")}
          </Text>
        </Stack>
        <NextLink href="/optimizer">
          <Button size="sm" marginTop="xs" gap="sm">
            <Sparkles className="h-3.5 w-3.5" />
            {t("dashboard.optimizerProgress.cta")}
          </Button>
        </NextLink>
      </Stack>
    </DashboardCard>
  );
};

const OptimizerProgressCard = ({
  isLoading,
  memos,
  currentScores,
  currentBpis,
  selectedIndex,
  onSelectIndex,
  sortOrder,
  onSortOrderChange,
}: OptimizerProgressCardProps) => {
  const { t, tFormat } = useTranslation();

  if (isLoading) return <OptimizerProgressSkeleton />;
  if (!memos || memos.length === 0) return <OptimizerProgressEmpty />;

  const clampedIndex = Math.min(selectedIndex, memos.length - 1);
  const memo = memos[clampedIndex];
  const steps = sortStepsByOrder(
    buildStepProgress(memo, currentScores, currentBpis),
    sortOrder,
  );

  return (
    <DashboardCard>
      <Inline gap="md" align="center" justify="between">
        <Text variant="inherit" size="sm" weight="bold" color="muted">
          {t("dashboard.optimizerProgress.title")}
        </Text>
        <Inline gap="xs" align="center">
          {memos.length > 1 && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={clampedIndex === 0}
                onClick={() => onSelectIndex(clampedIndex - 1)}
                aria-label={t("common.prev")}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Text
                minWidth="11"
                variant="inherit"
                size="11px"
                weight="bold"
                color="muted"
                align="center"
                family="mono"
              >
                {tFormat("dashboard.optimizerProgress.pager", {
                  current: clampedIndex + 1,
                  total: memos.length,
                })}
              </Text>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={clampedIndex === memos.length - 1}
                onClick={() => onSelectIndex(clampedIndex + 1)}
                aria-label={t("common.next")}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}
          {steps.length > 1 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  title={t(`optimizer.memo.stepSort.${sortOrder}`)}
                  aria-label={t(`optimizer.memo.stepSort.${sortOrder}`)}
                >
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {STEP_SORT_ORDERS.map((order) => (
                  <DropdownMenuCheckboxItem
                    key={order}
                    checked={sortOrder === order}
                    onCheckedChange={() => onSortOrderChange(order)}
                  >
                    {t(`optimizer.memo.stepSort.${order}`)}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <NextLink href="/optimizer">
            <Button
              variant="ghost"
              size="icon-sm"
              title={t("dashboard.optimizerProgress.cta")}
              aria-label={t("dashboard.optimizerProgress.cta")}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </NextLink>
        </Inline>
      </Inline>

      <Stack
        maxHeight="56"
        scrollbar="custom"
        paddingRight="xs"
        gap="lg"
        scrollable
        marginTop="xl"
      >
        {steps.map((step) => (
          <StepProgressRow
            key={step.songId}
            step={step}
            href={`/optimizer/${memo.reportId}`}
          />
        ))}
      </Stack>
    </DashboardCard>
  );
};

export default OptimizerProgressCard;
