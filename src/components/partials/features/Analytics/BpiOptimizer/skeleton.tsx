import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const BpiOptimizerSkeleton = () => (
  <Stack gap="lg">
    {Array.from({ length: 5 }).map((_, i) => (
      <Inline
        key={i}
        gap="lg"
        align="center"
        radius="card"
        border="default"
        surface="base"
        padding="lg"
      >
        <Skeleton className="h-7 w-7 rounded-full shrink-0" />
        <Stack gap="sm" grow minWidth="0">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </Stack>
        <Stack gap="xs" align="end" noShrink>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-16" />
        </Stack>
      </Inline>
    ))}
  </Stack>
);

export default BpiOptimizerSkeleton;
