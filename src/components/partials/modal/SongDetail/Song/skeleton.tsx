import { Skeleton } from "@/components/ui/skeleton";

function SongTabSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-30 rounded-lg" />
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

export default SongTabSkeleton;
