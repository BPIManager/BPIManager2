import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const OfficialArenaHistoryCardSkeleton = () => (
  <DashboardCard>
    <Inline gap="none" align="center" justify="between" marginBottom="xl">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-7 w-40 rounded-md" />
    </Inline>
    <Skeleton className="mb-6 h-3 w-56" />
    {[0, 1, 2].map((i) => (
      <Text key={i} as="div" variant="inherit" marginBottom="xl">
        <Skeleton className="mb-2 h-3 w-20" />
        <Skeleton className="h-36 w-full rounded-lg" />
      </Text>
    ))}
  </DashboardCard>
);

export default OfficialArenaHistoryCardSkeleton;
