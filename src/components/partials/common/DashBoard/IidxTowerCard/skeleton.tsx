import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const IidxTowerCardSkeleton = () => (
  <DashboardCard>
    <Skeleton className="mb-4 h-4 w-32" />
    <Stack asChild gap="lg">
      <div>
        {Array.from({ length: 5 }).map((_, i) => (
          <Inline key={i} gap="none" align="center" justify="between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-20" />
          </Inline>
        ))}
      </div>
    </Stack>
  </DashboardCard>
);

export default IidxTowerCardSkeleton;
