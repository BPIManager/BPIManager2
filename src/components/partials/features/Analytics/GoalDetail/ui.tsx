import { useState } from "react";
import NextLink from "next/link";
import { ChevronLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalBpiJourney } from "@/components/partials/common/OptimizerGoalCard/GoalCard";
import { GoalMeta } from "@/components/partials/common/OptimizerGoalCard/GoalMeta";
import type { OptimizeMemoResponse } from "@/hooks/analytics/useOptimizeMemo";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { GoalSongStep } from "@/types/songs/goal";
import { ShareGoalModal } from "./ShareGoalModal";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const GoalSummary = ({
  memo,
  steps,
  liveCurrentTotalBpi,
}: {
  memo: OptimizeMemoResponse;
  steps: GoalSongStep[];
  liveCurrentTotalBpi: number | null;
}) => {
  const { t } = useTranslation();
  const [isShareOpen, setIsShareOpen] = useState(false);

  return (
    <Stack asChild gap="xl">
      <section className="border-b border-bpim-border p-4">
        <Inline gap="md" wrap align="center" justify="between">
          <Button asChild variant="ghost" size="sm" gap="xs" paddingX="md">
            <NextLink href="/optimizer">
              <ChevronLeft className="h-4 w-4" aria-hidden />
              {t("page.optimizer.title")}
            </NextLink>
          </Button>
          <Inline gap="lg" align="center">
            <GoalMeta memo={memo} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              noShrink
              gap="sm"
              onClick={() => setIsShareOpen(true)}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden />
              {t("optimizer.memo.shareShort")}
            </Button>
          </Inline>
        </Inline>

        <GoalBpiJourney
          memo={memo}
          liveCurrentTotalBpi={liveCurrentTotalBpi}
          steps={steps}
        />

        <ShareGoalModal
          reportId={memo.reportId}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      </section>
    </Stack>
  );
};

export default GoalSummary;
