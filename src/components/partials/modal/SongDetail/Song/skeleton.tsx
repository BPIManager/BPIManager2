import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function SongTabSkeleton() {
  return (
    <Stack gap="3xl">
      <Skeleton className="h-30 rounded-lg" />
      <Skeleton className="h-64 rounded-lg" />
    </Stack>
  );
}

export default SongTabSkeleton;
