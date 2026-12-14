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
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

const RivalWinLossSummary = ({ userId }: { userId?: string | undefined }) => {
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
      <Text as="h3" variant="section-eyebrow" marginBottom="xl">
        {t("dashboard.rivals.title")}
      </Text>

      {isLoading ? (
        <RivalWinLossSummarySkeleton />
      ) : rivals.length === 0 ? (
        <RivalWinLossSummaryNotFound />
      ) : (
        <Stack gap="xl">
          {visibleItems.map((rival) => (
            <RivalComparisonRow key={rival.userId} rival={rival} />
          ))}
        </Stack>
      )}

      {hasMore && (
        <Button
          variant="ghost"
          size="sm"
          foreground="muted"
          transition="colors"
          hoverBackground="overlay-muted"
          hoverForeground="text"
          marginTop="xl"
          display="flex"
          align="center"
          justify="center"
          gap="md"
          onClick={() => setShowAll(!showAll)}
          fullWidth
        >
          {showAll ? (
            <>
              <ChevronUp className="h-4 w-4" /> {t("dashboard.rivals.collapse")}
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> {rivals.length - displayCount}{" "}
              {t("dashboard.rivals.showMore")}
            </>
          )}
        </Button>
      )}
    </DashboardCard>
  );
};

export default RivalWinLossSummary;
