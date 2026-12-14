import { Skeleton } from "@/components/ui/skeleton";
import { Stack } from "@/components/ui/complex/layout/layout";

function NotesSkeleton() {
  return (
    <Stack gap="md">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-xl" />
      ))}
    </Stack>
  );
}

export default NotesSkeleton;
