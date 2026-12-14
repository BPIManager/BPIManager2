import { Skeleton } from "@/components/ui/skeleton";
import LogNavigatorSkeleton from "../LogsNav/skeleton";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

const LogsDetailContentSkeleton = () => {
  return (
    <Stack gap="3xl" fullWidth>
      <LogNavigatorSkeleton />

      <Stack gap="3xl">
        <Inline gap="md" align="stretch" marginBottom="xl">
          <Skeleton className="h-10 w-1/2 rounded-md" />
          <Skeleton className="h-10 w-1/2 rounded-md" />
        </Inline>

        <Skeleton className="h-20 w-full rounded-xl" />

        <Grid gap="xl" columns={1} mdColumns={3}>
          <Skeleton className="h-25 rounded-xl" />
          <Skeleton className="h-25 rounded-xl" />
          <Skeleton className="h-25 rounded-xl" />
        </Grid>

        <Grid gap="xl" columns={1} lgColumns={2}>
          <Skeleton className="h-75 rounded-xl" />
          <Skeleton className="h-75 rounded-xl" />
        </Grid>

        <Stack gap="xl">
          <Skeleton className="h-50 w-full rounded-xl" />
          <Skeleton className="h-50 w-full rounded-xl" />
        </Stack>
      </Stack>
    </Stack>
  );
};

export default LogsDetailContentSkeleton;
