import { Skeleton } from "@/components/ui/skeleton";

function PracticeSongsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default PracticeSongsSkeleton;
