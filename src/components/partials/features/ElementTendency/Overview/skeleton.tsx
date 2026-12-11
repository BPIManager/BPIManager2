import { Skeleton } from "@/components/ui/skeleton";

function TendencyOverviewSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 10 }).map((_, i) => (
        <Skeleton key={i} className="h-22 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default TendencyOverviewSkeleton;
