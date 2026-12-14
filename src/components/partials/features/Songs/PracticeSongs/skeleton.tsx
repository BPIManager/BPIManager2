import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function PracticeSongsSkeleton() {
  return (
    <Stack gap="md">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-lg" />
      ))}
    </Stack>
  );
}

export default PracticeSongsSkeleton;
