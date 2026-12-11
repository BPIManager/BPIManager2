import { Skeleton } from "@/components/ui/skeleton";

function SongChartSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-96 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </div>
  );
}

export default SongChartSkeleton;
