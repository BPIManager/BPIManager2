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
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import type { GoalSongStep } from "@/types/songs/goal";
import {
  buildStepProgress,
  countAchievedGoals,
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
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";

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
    <Surface
      asChild
      cursor="pointer"
      direction="col"
      gap={1}
      textAlign="left"
      variant="ghost"
      interactive
      display="flex"
    >
      <NextLink href={href}>
        <Flex align="center" justify="between" gap={2}>
          <Flex minW={0} align="center" gap={1.5}>
            <DifficultyChip difficulty={step.difficulty}>
              {step.difficulty.charAt(0)}
            </DifficultyChip>
            <Text
              minW={0}
              flex={1}
              truncate
              textStyle="bodyStrong"
              tone="default"
            >
              {step.title}
            </Text>
          </Flex>
          <Text
            shrink={0}
            textStyle="bodyStrong"
            numeric
            tone={isAchieved ? "primary" : "muted"}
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
        </Flex>
        <Swatch paint="track" h={1.5} w="full" overflow="hidden">
          <Swatch
            h="full"
            style={{ width: `${Math.max(pct, 3)}%` }}
            paint="primary"
            shape="round"
          />
        </Swatch>
      </NextLink>
    </Surface>
  );
};

const OptimizerProgressEmpty = () => {
  const { t } = useTranslation();
  return (
    <DashCard>
      <Text textStyle="heading" tone="default">
        {t("dashboard.optimizerProgress.title")}
      </Text>
      <Flex direction="col" align="center" gap={3} padY="xl" textAlign="center">
        <Swatch
          display="flex"
          paint="primarySoft"
          h={12}
          w={12}
          align="center"
          justify="center"
          tone="primary"
        >
          <Box as={Target} h={6} w={6} />
        </Swatch>
        <Flex direction="col" gap={1}>
          <Text textStyle="heading" tone="default">
            {t("dashboard.optimizerProgress.emptyTitle")}
          </Text>
          <Text maxW="xs" textStyle="body" prose tone="muted">
            {t("dashboard.optimizerProgress.emptyDesc")}
          </Text>
        </Flex>
        <NextLink href="/optimizer">
          <Box asChild mt={1} gap={1.5}>
            <Button size="sm">
              <Box as={Sparkles} h={3.5} w={3.5} />
              {t("dashboard.optimizerProgress.cta")}
            </Button>
          </Box>
        </NextLink>
      </Flex>
    </DashCard>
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

  const achieved = countAchievedGoals(steps);
  const pointsLeft = steps.reduce((sum, s) => sum + remainingScoreToGoal(s), 0);

  return (
    <DashCard hue="goal" gap={3}>
      <CardLead
        title={t("dashboard.optimizerProgress.title")}
        actions={
          <Flex align="center" gap={1}>
            {memos.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={clampedIndex === 0}
                  onClick={() => onSelectIndex(clampedIndex - 1)}
                  aria-label={t("common.prev")}
                >
                  <Box as={ChevronLeft} h={4} w={4} />
                </Button>
                <Text
                  minW={11}
                  textAlign="center"
                  textStyle="bodyStrong"
                  numeric
                  tone="muted"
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
                  <Box as={ChevronRight} h={4} w={4} />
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
                    <Box as={ArrowUpDown} h={4} w={4} />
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
                <Box as={ArrowUpRight} h={4} w={4} />
              </Button>
            </NextLink>
          </Flex>
        }
        figure={{
          value: String(achieved),
          unit: tFormat("dashboard.figure.goalsOf", { total: steps.length }),
          label: t("dashboard.figure.goalsDone"),
          sub: tFormat("dashboard.figure.goalBpi", {
            bpi: memo.targetBpi.toFixed(2),
          }),
          aside: [
            {
              label: t("dashboard.figure.goalsLeft"),
              value: tFormat("dashboard.figure.goalPoints", {
                count: pointsLeft,
              }),
            },
          ],
        }}
      >
        <Text display="block" tone="primary">
          <SegmentGauge
            segments={Math.max(steps.length, 1)}
            value={steps.length > 0 ? achieved / steps.length : 0}
          />
        </Text>
      </CardLead>

      <Flex maxH={56} direction="col" gap={3} overflowY="auto" padR="xs">
        {steps.map((step) => (
          <StepProgressRow
            key={step.songId}
            step={step}
            href={`/optimizer/${memo.reportId}`}
          />
        ))}
      </Flex>
    </DashCard>
  );
};

export default OptimizerProgressCard;
