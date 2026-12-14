import RivalSummaryCard from "./ui";
import RivalSummarySkeleton from "./skeleton";
import RivalWinLossSummaryNotFound from "@/components/partials/common/ErrorStates/RivalWinLossSummaryNotFound";
import FetchErrorState, {
  type FetchError,
} from "@/components/partials/common/ErrorStates/FetchErrorState";
import { RivalSummaryResult } from "@/types/social/rival";
import { Grid } from "@/components/ui/complex/layout/layout";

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
      <Grid gap="xl" columns={1} xlColumns={2}>
        {Array.from({ length: 6 }).map((_, i) => (
          <RivalSummarySkeleton key={i} />
        ))}
      </Grid>
    );
  }

  if (results.length === 0) return <RivalWinLossSummaryNotFound />;

  return (
    <Grid gap="xl" columns={1} xlColumns={2}>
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
