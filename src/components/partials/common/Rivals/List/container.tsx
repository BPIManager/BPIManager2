import RivalSummaryCard from "./ui";
import RivalSummarySkeleton from "@/components/partials/common/UserList/Card/skeleton";
import RivalWinLossSummaryNotFound from "@/components/partials/common/ErrorStates/RivalWinLossSummaryNotFound";
import FetchErrorState, {
  type FetchError,
} from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import { RivalSummaryResult } from "@/types/social/rival";
import Grid from "@/components/ui/complex/layout/box/grid";

interface RivalListProps {
  results: RivalSummaryResult[];
  isLoading: boolean;
  error: FetchError;
  onCardClick: (userId: string) => void;
}

const RivalList = ({
  results,
  isLoading,
  error,
  onCardClick,
}: RivalListProps) => {
  if (error) {
    return <FetchErrorState error={error} />;
  }

  if (isLoading) {
    return (
      <Grid cols={{ base: 1, lg: 2 }} gap={4}>
        {Array.from({ length: 6 }).map((_, i) => (
          <RivalSummarySkeleton key={i} />
        ))}
      </Grid>
    );
  }

  if (results.length === 0) return <RivalWinLossSummaryNotFound />;

  return (
    <Grid cols={{ base: 1, lg: 2 }} gap={4}>
      {results.map((rival) => (
        <RivalSummaryCard
          key={rival.userId}
          rival={rival}
          onClick={() => onCardClick(rival.userId)}
        />
      ))}
    </Grid>
  );
};

export default RivalList;
