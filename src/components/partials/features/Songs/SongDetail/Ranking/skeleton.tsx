import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function RankingTabSkeleton() {
  return (
    <Stack gap="md">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </Stack>
  );
}

export default RankingTabSkeleton;
