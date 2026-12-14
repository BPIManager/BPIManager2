import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

export const RivalHeaderSkeleton = () => (
  <Stack gap="xl" fullWidth>
    <Stack gap="xl" align="center" rowAt="md">
      <Skeleton className="h-24 w-24 rounded-full shrink-0" />
      <Stack gap="md" align="center" grow rowAlign="start" rowAt="md">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-3 w-24" />
        <Inline gap="md" align="stretch">
          <Skeleton className="h-5 w-12" />
          <Skeleton className="h-5 w-20" />
        </Inline>
      </Stack>
      <Skeleton className="h-8 w-full rounded-full md:w-24" />
    </Stack>
    <Skeleton className="h-16 w-full rounded-lg" />
  </Stack>
);

export const RivalBodySkeleton = () => (
  <Stack gap="3xl">
    <Separator className="bg-bpim-surface-2/60" />
    <Stack gap="lg">
      <Skeleton className="h-3 w-24" />
      <Grid gap="xl" columns={1} smColumns={2}>
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-32 rounded-xl" />
      </Grid>
    </Stack>
    <Stack gap="lg">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="h-62.5 w-full rounded-xl md:h-75" />
    </Stack>
    <Skeleton className="h-12 w-full rounded-xl" />
  </Stack>
);
