import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { BPM_CONST } from "@/constants/iidx/bpmBands";

const BpmBpiSkeleton = () => (
  <DashboardCard>
    <div className="mb-6 flex items-center justify-between">
      <Skeleton className="h-4 w-40" />
    </div>
    <div className="flex flex-col gap-3">
      {BPM_CONST.BPM_BAND_ORDER.map((label) => (
        <div key={label} className="flex items-center gap-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-2.5 flex-1" />
          <Skeleton className="h-3 w-10" />
        </div>
      ))}
    </div>
  </DashboardCard>
);

export default BpmBpiSkeleton;
