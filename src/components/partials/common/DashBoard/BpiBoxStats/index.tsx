import { useState } from "react";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useBpiBoxStats } from "@/hooks/stats/useBpiBoxStats";
import BpiBoxStatsChart from "./ui";
import { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";

const BpiBoxStatsSection = ({ userId }: { userId: string }) => {
  const { levels, diffs, version } = useStatsFilter();
  const [groupBy, setGroupBy] = useState<StatsGroupBy>("day");
  const { stats, isLoading, isError } = useBpiBoxStats(
    userId,
    levels,
    diffs,
    version,
    groupBy,
  );

  if (isError) {
    return (
      <DashboardCard>
        <FetchErrorState error={isError} />
      </DashboardCard>
    );
  }

  return (
    <BpiBoxStatsChart
      data={stats}
      isLoading={isLoading}
      groupBy={groupBy}
      onGroupByChange={setGroupBy}
    />
  );
};

export default BpiBoxStatsSection;
