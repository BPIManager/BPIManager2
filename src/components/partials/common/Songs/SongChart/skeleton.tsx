import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function SongChartSkeleton() {
  return (
    <Stack gap="xl">
      <Skeleton className="h-96 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </Stack>
  );
}

export default SongChartSkeleton;
