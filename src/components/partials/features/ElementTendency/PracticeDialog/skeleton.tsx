import { Skeleton } from "@/components/ui/skeleton";

function PracticeListSkeleton() {
  return Array.from({ length: 6 }).map((_, i) => (
    <li key={i}>
      <Skeleton className="h-20 w-full rounded-lg" />
    </li>
  ));
}

export default PracticeListSkeleton;
