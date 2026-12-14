import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const ArenaAverageFilterSkeleton = () => (
  <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4">
    <Stack gap="3xl" rowAt="md" rowAlign="start" mdGap="5xl">
      <Stack mdMinWidth="60" gap="md" minWidth="full">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-9 w-full rounded-md" />
      </Stack>
      <Stack gap="md">
        <Skeleton className="h-3 w-12" />
        <Inline height="9" gap="4xl" align="center">
          <Inline gap="md" align="center">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-8" />
          </Inline>
          <Inline gap="md" align="center">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-8" />
          </Inline>
        </Inline>
      </Stack>
    </Stack>
  </div>
);

export default ArenaAverageFilterSkeleton;
