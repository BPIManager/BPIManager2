import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useRivalSummary } from "@/hooks/social/useRivalSummary";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import RivalComparisonRow from "./ui";
import RivalWinLossSummarySkeleton from "./skeleton";
import RivalWinLossSummaryNotFound from "@/components/partials/common/ErrorStates/RivalWinLossSummaryNotFound";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const RivalWinLossSummary = ({ userId }: { userId?: string | undefined }) => {
  const { levels, diffs, version } = useStatsFilter();
  const { rivals, isLoading } = useRivalSummary({
    userId,
    version,
    levels,
    difficulties: diffs,
  });
  const [showAll, setShowAll] = useState(false);
  const { t, tFormat } = useTranslation();

  const displayCount = 5;
  const hasMore = rivals.length > displayCount;
  const visibleItems = showAll ? rivals : rivals.slice(0, displayCount);

  const ahead = rivals.filter((r) => r.stats.win > r.stats.lose).length;
  const wins = rivals.reduce((sum, r) => sum + r.stats.win, 0);
  const losses = rivals.reduce((sum, r) => sum + r.stats.lose, 0);
  const decided = wins + losses;

  return (
    <DashCard hue="rival" gap={3}>
      <CardLead
        figure={
          rivals.length > 0
            ? {
                value: String(ahead),
                unit: tFormat("dashboard.figure.rivalsOf", {
                  total: rivals.length,
                }),
                label: t("dashboard.figure.rivalsAhead"),
                aside:
                  decided > 0
                    ? [
                        {
                          label: t("dashboard.figure.winRate"),
                          value: `${Math.round((wins / decided) * 100)}%`,
                        },
                      ]
                    : undefined,
              }
            : undefined
        }
        title={t("dashboard.rivals.title")}
        description={
          rivals.length > 0 ? t("dashboard.figure.rivalsScale") : undefined
        }
      />

      {isLoading ? (
        <RivalWinLossSummarySkeleton />
      ) : rivals.length === 0 ? (
        <RivalWinLossSummaryNotFound />
      ) : (
        <Flex direction="col" gap={3}>
          {visibleItems.map((rival) => (
            <RivalComparisonRow key={rival.userId} rival={rival} />
          ))}
        </Flex>
      )}

      {hasMore && (
        <Flex
          asChild
          w="full"
          align="center"
          justify="center"
          gap={2}
          textStyle="body"
          tone="muted"
        >
          <Button variant="ghost" onClick={() => setShowAll(!showAll)}>
            {showAll ? (
              <>
                <Box as={ChevronUp} h={4} w={4} />{" "}
                {t("dashboard.rivals.collapse")}
              </>
            ) : (
              <>
                <Box as={ChevronDown} h={4} w={4} />{" "}
                {rivals.length - displayCount} {t("dashboard.rivals.showMore")}
              </>
            )}
          </Button>
        </Flex>
      )}
    </DashCard>
  );
};

export default RivalWinLossSummary;
