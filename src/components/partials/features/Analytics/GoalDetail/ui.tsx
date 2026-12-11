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
    <section className="flex flex-col gap-4 border-b border-bpim-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="gap-1 px-2">
          <NextLink href="/optimizer">
            <ChevronLeft className="h-4 w-4" aria-hidden />
            {t("page.optimizer.title")}
          </NextLink>
        </Button>
        <div className="flex items-center gap-3">
          <GoalMeta memo={memo} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0 gap-1.5"
            onClick={() => setIsShareOpen(true)}
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden />
            {t("optimizer.memo.shareShort")}
          </Button>
        </div>
      </div>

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
  );
};

export default GoalSummary;
