import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const OptimizerProgressSkeleton = () => (
  <DashboardCard>
    <Inline gap="none" align="center" justify="between">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-3 w-12" />
    </Inline>
    <Stack gap="lg" marginTop="xl">
      {[0, 1, 2].map((i) => (
        <Stack key={i} gap="sm">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-2 w-full rounded-full" />
        </Stack>
      ))}
    </Stack>
  </DashboardCard>
);

export default OptimizerProgressSkeleton;
