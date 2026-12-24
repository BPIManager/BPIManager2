import { useActivity } from "@/hooks/stats/useActivity";
import ActivityCalendar from "./ui";
import ActivityCalendarSkeleton from "./skeleton";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { NoDataAlert } from "@/components/partials/common/DashBoard/NoData";

const useFilteredActivity = (userId?: string) => {
  const { levels, diffs, version } = useStatsFilter();
  return { ...useActivity(userId, levels, diffs, version), version };
};

/** 絞り込みの範囲にスコアの更新が 1 件も無いときの案内 */
export const NoActivityNotice = ({ userId }: { userId: string }) => {
  const { activity } = useFilteredActivity(userId);
  return activity?.length === 0 ? <NoDataAlert /> : null;
};

const ActivitySection = ({ userId }: { userId?: string }) => {
  const { activity, isLoading, version } = useFilteredActivity(userId);

  if (isLoading) return <ActivityCalendarSkeleton />;

  return activity ? (
    <ActivityCalendar
      data={activity}
      userId={userId as string}
      version={version}
    />
  ) : null;
};

export default ActivitySection;
