import { Skeleton } from "@/components/ui/skeleton";

function SongTabSkeleton() {
  return (
    <div className="flex flex-col gap-6 px-2 py-4">
      <Skeleton className="h-30 rounded-lg" />
      <Skeleton className="h-64 rounded-lg" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default SongTabSkeleton;
