import { useState } from "react";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useTotalBpiHistory } from "@/hooks/stats/useTotalBPIHistory";
import TotalBpiHistoryChart from "./ui";
import { getVersionNameFromNumber } from "@/constants/iidx/versionTitles";
import { useHeldData } from "@/hooks/common/useHeldData";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import {
  resolveTotalBpiScope,
  totalBpiScopeLabel,
} from "@/utils/stats/totalBpiScope";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";

const BpiHistorySection = ({
  myUserId,
  rivalUserId,
  myName,
  rivalName,
}: {
  myUserId: string;
  rivalUserId?: string;
  myName?: string;
  rivalName?: string;
}) => {
  const { levels, diffs, version, compareVersion } = useStatsFilter();
  const scope = resolveTotalBpiScope(levels, diffs);
  const [groupBy, setGroupBy] = useState<StatsGroupBy>("day");
  const [isRatchetHistoryOpen, setIsRatchetHistoryOpen] = useState(false);
  const [ratchetGroupBy, setRatchetGroupBy] = useState<StatsGroupBy>("day");

  const isCompareMode = !rivalUserId && !!compareVersion;
  const effectiveRivalUserId =
    rivalUserId ?? (isCompareMode ? myUserId : undefined);
  const effectiveRivalVersion = rivalUserId ? version : compareVersion;
  const effectiveRivalName = rivalUserId
    ? rivalName
    : getVersionNameFromNumber(compareVersion);

  const {
    history: latestMyHistory,
    isLoading: myLoading,
    isError: myError,
  } = useTotalBpiHistory(myUserId, version, scope, groupBy);
  const { history: rivalHistory, isLoading: rivalLoading } = useTotalBpiHistory(
    effectiveRivalUserId,
    effectiveRivalVersion,
    scope,
    groupBy,
  );

  const my = useHeldData(latestMyHistory, myLoading, myUserId);

  const { history: ratchetHistory, isLoading: isRatchetHistoryLoading } =
    useTotalBpiHistory(
      isRatchetHistoryOpen ? myUserId : undefined,
      version,
      scope,
      ratchetGroupBy,
    );

  if (myError) {
    return (
      <DashCard>
        <FetchErrorState error={myError} />
      </DashCard>
    );
  }

  return (
    <TotalBpiHistoryChart
      scopeLabel={totalBpiScopeLabel(scope)}
      myData={my.data}
      rivalData={effectiveRivalUserId ? rivalHistory : undefined}
      isLoading={
        (myLoading && !my.isStale) || (!!effectiveRivalUserId && rivalLoading)
      }
      isStale={my.isStale}
      myName={myName}
      rivalName={effectiveRivalName}
      groupBy={groupBy}
      onGroupByChange={setGroupBy}
      ratchetHistory={{
        isOpen: isRatchetHistoryOpen,
        onOpenChange: setIsRatchetHistoryOpen,
        data: ratchetHistory,
        isLoading: isRatchetHistoryLoading,
        groupBy: ratchetGroupBy,
        onGroupByChange: setRatchetGroupBy,
      }}
    />
  );
};

export default BpiHistorySection;
