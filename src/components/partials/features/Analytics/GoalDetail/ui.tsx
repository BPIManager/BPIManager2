import { useState } from "react";
import NextLink from "next/link";
import { ChevronLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalBpiJourney } from "@/components/partials/common/OptimizerGoalCard/GoalCard";
import { GoalNameEditor } from "@/components/partials/common/OptimizerGoalCard/GoalName";
import { GoalMeta } from "@/components/partials/common/OptimizerGoalCard/GoalMeta";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import { ShareGoalModal } from "./ShareGoalModal";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

const GoalSummary = ({
  memo,
  steps,
  liveCurrentTotalBpi,
  onRename,
}: {
  memo: OptimizeMemoResponse;
  steps: GoalSongStep[];
  liveCurrentTotalBpi: number | null;
  onRename: (name: string) => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [isShareOpen, setIsShareOpen] = useState(false);

  return (
    <Flex direction="col" gap={3} pad="md">
      <Flex align="center" justify="between" gap={2}>
        <Box asChild gap={1}>
          <Button asChild variant="ghost" size="sm">
            <NextLink href="/optimizer">
              <Box as={ChevronLeft} h={4} w={4} aria-hidden />
              {t("page.optimizer.title")}
            </NextLink>
          </Button>
        </Box>
        <Box asChild shrink={0} gap={1.5}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsShareOpen(true)}
          >
            <Box as={Share2} h={3.5} w={3.5} aria-hidden />
            {t("optimizer.memo.shareShort")}
          </Button>
        </Box>
      </Flex>

      <DashCard as="section" hue="goal" gap={4}>
        <Flex direction="col" gap={1}>
          <GoalNameEditor memo={memo} onRename={onRename} />
          <GoalMeta memo={memo} />
        </Flex>
        <GoalBpiJourney
          memo={memo}
          liveCurrentTotalBpi={liveCurrentTotalBpi}
          steps={steps}
        />
      </DashCard>

      <ShareGoalModal
        reportId={memo.reportId}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </Flex>
  );
};

export default GoalSummary;
