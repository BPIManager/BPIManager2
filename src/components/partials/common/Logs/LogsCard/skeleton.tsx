import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

export const LogsCardSkeleton = () => {
  return (
    <div className="w-full rounded-xl border border-bpim-border bg-bpim-bg p-4">
      <Inline gap="none" align="start" justify="between" marginBottom="xl">
        <Stack gap="md">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-6 w-40" />
        </Stack>
        <Skeleton className="h-8 w-24 rounded-md" />
      </Inline>

      <Stack gap="md">
        <Skeleton className="h-2.5 w-20 mb-1" />
        <Grid gap="md" columns={1} mdColumns={2}>
          <Skeleton className="h-10 w-full rounded-sm" />
          <Skeleton className="h-10 w-full rounded-sm" />
        </Grid>
      </Stack>
    </div>
  );
};

export const LogsGroupSkeleton = () => {
  return (
    <div className="relative">
      <Inline
        position="relative"
        zIndex="10"
        gap="xl"
        align="center"
        marginBottom="xl"
      >
        <Skeleton className="hidden h-3 w-3 rounded-full md:block shrink-0" />
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </Inline>

      <div
        className={cn(
          "rounded-lg border border-bpim-border bg-bpim-surface p-4 mb-4",
          "md:ml-8",
        )}
      >
        <Stack gap="xl" rowAt="sm" rowAlign="center" rowJustify="between">
          <Inline gap="4xl" align="stretch">
            <Stack gap="md">
              <Skeleton className="h-2.5 w-12" />
              <Skeleton className="h-5 w-24" />
            </Stack>
            <Stack gap="md">
              <Skeleton className="h-2.5 w-12" />
              <Skeleton className="h-5 w-20" />
            </Stack>
          </Inline>
          <Skeleton className="hidden h-9 w-32 rounded-md sm:block" />
        </Stack>
      </div>

      <Stack mdMarginLeft="4xl" gap="lg">
        <LogsCardSkeleton />
        <LogsCardSkeleton />
      </Stack>
    </div>
  );
};
