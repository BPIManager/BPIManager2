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
import CardHeader from "@/components/ui/complex/layout/card-header/card-header";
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
  const { t } = useTranslation();

  const displayCount = 5;
  const hasMore = rivals.length > displayCount;
  const visibleItems = showAll ? rivals : rivals.slice(0, displayCount);

  return (
    <DashCard>
      <Box asChild mb={4}>
        <CardHeader title={t("dashboard.rivals.title")} />
      </Box>

      {isLoading ? (
        <RivalWinLossSummarySkeleton />
      ) : rivals.length === 0 ? (
        <RivalWinLossSummaryNotFound />
      ) : (
        <Flex direction="col" gap={4}>
          {visibleItems.map((rival) => (
            <RivalComparisonRow key={rival.userId} rival={rival} />
          ))}
        </Flex>
      )}

      {hasMore && (
        <Flex
          asChild
          mt={4}
          w="full"
          align="center"
          justify="center"
          gap={2}
          fontSize="xs"
          color="bpim-muted"
          transition="colors"
          _hover={{ bg: "bpim-overlay/50", color: "bpim-text" }}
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
