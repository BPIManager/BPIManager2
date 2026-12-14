import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useRivalSummary } from "@/hooks/social/useRivalSummary";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import RivalComparisonRow from "./ui";
import RivalWinLossSummarySkeleton from "./skeleton";
import RivalWinLossSummaryNotFound from "@/components/partials/common/ErrorStates/RivalWinLossSummaryNotFound";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";

const RivalWinLossSummary = ({
  userId,
}: {
  userId?: string | undefined;
}) => {
  const { levels, diffs, version } = useStatsFilter();
  const { rivals, isLoading } = useRivalSummary({
    userId,
    version,
    levels,
    difficulties: diffs,
  });
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation();

  const displayCount = 5;
  const hasMore = rivals.length > displayCount;
  const visibleItems = showAll ? rivals : rivals.slice(0, displayCount);

  return (
    <DashboardCard>
      <h3 className="mb-4 text-sm font-bold uppercase text-bpim-muted">
        {t("dashboard.rivals.title")}
      </h3>

      {isLoading ? (
        <RivalWinLossSummarySkeleton />
      ) : rivals.length === 0 ? (
        <RivalWinLossSummaryNotFound />
      ) : (
        <div className="flex flex-col gap-4">
          {visibleItems.map((rival) => (
            <RivalComparisonRow key={rival.userId} rival={rival} />
          ))}
        </div>
      )}

      {hasMore && (
        <Button
          variant="ghost"
          className="mt-4 flex w-full items-center justify-center gap-2 text-xs text-bpim-muted transition-colors hover:bg-bpim-overlay/50 hover:text-bpim-text"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? (
            <>
              <ChevronUp className="h-4 w-4" /> {t("dashboard.rivals.collapse")}
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> {rivals.length - displayCount} {t("dashboard.rivals.showMore")}
            </>
          )}
        </Button>
      )}
    </DashboardCard>
  );
};

export default RivalWinLossSummary;
