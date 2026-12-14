import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function TendencyDetailSkeleton() {
  return (
    <Stack gap="xl">
      <Skeleton className="h-28 rounded-2xl" />
      <Stack gap="md">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-18 w-full rounded-lg" />
        ))}
      </Stack>
    </Stack>
  );
}

export default TendencyDetailSkeleton;
