import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { BPM_CONST } from "@/constants/iidx/bpmBands";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const BpmBpiSkeleton = () => (
  <DashboardCard>
    <Inline gap="none" align="center" justify="between" marginBottom="3xl">
      <Skeleton className="h-4 w-40" />
    </Inline>
    <Stack gap="lg">
      {BPM_CONST.BPM_BAND_ORDER.map((label) => (
        <Inline key={label} gap="md" align="center">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-2.5 flex-1" />
          <Skeleton className="h-3 w-10" />
        </Inline>
      ))}
    </Stack>
  </DashboardCard>
);

export default BpmBpiSkeleton;
