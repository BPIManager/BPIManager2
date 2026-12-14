import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const LogNavigatorSkeleton = () => (
  <Inline
    gap="none"
    align="center"
    justify="between"
    fullWidth
    radius="card"
    border="default"
    surface="background"
    padding="md"
    marginBottom="3xl"
  >
    <div className="flex-1">
      <Skeleton className="h-10 w-15 rounded-md md:w-30" />
    </div>

    <Stack gap="xs" align="center" paddingX="md">
      <Skeleton className="h-2.5 w-10" />
      <Skeleton className="h-3.5 w-20 md:w-30" />
    </Stack>

    <Inline gap="none" align="stretch" justify="end" grow>
      <Skeleton className="h-10 w-15 rounded-md md:w-30" />
    </Inline>
  </Inline>
);

export default LogNavigatorSkeleton;
