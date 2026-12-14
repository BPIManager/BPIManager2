import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const GlobalRankingContainerSkeleton = () => {
  return (
    <Stack gap="md">
      <Inline gap="lg" align="stretch" marginBottom="xl">
        <Skeleton className="h-9 flex-1 rounded-md" />
        <Skeleton className="h-9 flex-1 rounded-md" />
      </Inline>
      <Stack gap="sm" marginTop="md">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </Stack>
    </Stack>
  );
};

export default GlobalRankingContainerSkeleton;
