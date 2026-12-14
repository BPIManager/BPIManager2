import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline } from "@/components/ui/complex/layout/layout";

const ActivityCalendarSkeleton = () => {
  return (
    <DashboardCard className="p-5">
      <Skeleton className="mb-4 h-4 w-24" />

      <Inline gap="md" align="start">
        <div
          className="grid gap-0.75"
          style={{
            gridTemplateRows: "repeat(7, 11px)",
            marginTop: "2px",
          }}
        >
          <div className="h-2.75" />
          <Skeleton className="h-2.75 w-6" />
          <div className="h-2.75" />
          <Skeleton className="h-2.75 w-6" />
          <div className="h-2.75" />
          <Skeleton className="h-2.75 w-6" />
          <div className="h-2.75" />
        </div>
        <Skeleton className="h-23.75 flex-1 rounded-sm" />
      </Inline>

      <Inline gap="xs" align="stretch" justify="end" marginTop="lg">
        <Skeleton className="h-3 w-20" />
      </Inline>
    </DashboardCard>
  );
};

export default ActivityCalendarSkeleton;
