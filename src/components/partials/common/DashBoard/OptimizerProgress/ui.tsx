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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex
      asChild
      cursor="pointer"
      direction="col"
      gap={1}
      rounded="lg"
      textAlign="left"
      transition="opacity"
      _hover={{ opacity: 80 }}
    >
      <NextLink href={href}>
        <Flex align="center" justify="between" gap={2}>
          <Flex minW={0} align="center" gap={1.5}>
            <Text
              shrink={0}
              rounded
              px={1}
              py={0.5}
              fontSize="2xs"
              fontWeight="black"
              color="white"
              className={DIFF_COLORS[step.difficulty]}
            >
              {step.difficulty.charAt(0)}
            </Text>
            <Text
              minW={0}
              flex={1}
              truncate
              fontSize="xs"
              fontWeight="bold"
              color="bpim-text"
            >
              {step.title}
            </Text>
          </Flex>
          <Text
            shrink={0}
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color={isAchieved ? "bpim-success" : "bpim-muted"}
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
        <Box
          h={1.5}
          w="full"
          overflow="hidden"
          rounded="full"
          bg="bpim-muted/15"
        >
          <Box
            h="full"
            rounded="full"
            transition="all"
            duration={500}
            bg={isAchieved ? "bpim-success" : "bpim-primary"}
            style={{ width: `${Math.max(pct, 3)}%` }}
          />
        </Box>
      </NextLink>
    </Flex>
  );
};

const OptimizerProgressEmpty = () => {
  const { t } = useTranslation();
  return (
    <DashCard>
      <Text fontSize="sm" fontWeight="bold" color="bpim-muted">
        {t("dashboard.optimizerProgress.title")}
      </Text>
      <Flex direction="col" align="center" gap={3} py={6} textAlign="center">
        <Flex
          h={12}
          w={12}
          align="center"
          justify="center"
          rounded="full"
          bg="bpim-primary/10"
          color="bpim-primary"
        >
          <Box as={Target} h={6} w={6} />
        </Flex>
        <Flex direction="col" gap={1}>
          <Text fontSize="sm" fontWeight="bold" color="bpim-text">
            {t("dashboard.optimizerProgress.emptyTitle")}
          </Text>
          <Text maxW="xs" fontSize="xs" leading="relaxed" color="bpim-muted">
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

  return (
    <DashCard>
      <Flex align="center" justify="between" gap={2}>
        <Text fontSize="sm" fontWeight="bold" color="bpim-muted">
          {t("dashboard.optimizerProgress.title")}
        </Text>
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
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-muted"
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
      </Flex>

      <Flex mt={4} maxH={56} direction="col" gap={3} overflowY="auto" pr={1}>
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
