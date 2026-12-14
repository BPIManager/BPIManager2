import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

const CurrentBpiSkeleton = () => (
  <DashboardCard>
    <Inline gap="none" align="start" justify="between">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="size-7 rounded-lg" />
    </Inline>

    <Inline gap="4xl" align="end" marginTop="xl">
      <Skeleton className="h-12 w-32 md:h-14 md:w-44" />
      <Stack gap="md">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-7 w-24" />
      </Stack>
    </Inline>

    <Text as="div" variant="inherit" marginTop="2xl">
      <Skeleton className="h-10.5 w-full rounded-lg" />
    </Text>
  </DashboardCard>
);

export default CurrentBpiSkeleton;
