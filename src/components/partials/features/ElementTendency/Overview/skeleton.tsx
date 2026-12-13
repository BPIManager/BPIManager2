import { Skeleton } from "@/components/ui/skeleton";

function TendencyOverviewSkeleton() {
  return (
    <div className="grid gap-2 @3xl/tendency:grid-cols-2">
      {Array.from({ length: 10 }).map((_, i) => (
        <Skeleton key={i} className="h-22 w-full rounded-lg" />
      ))}
    </div>
  );
}

export default TendencyOverviewSkeleton;
