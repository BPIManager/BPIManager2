import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/dash-card";

function SongDetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <DashCard className="p-4 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex-1 flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-5 w-20" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="rounded-lg border border-bpim-border bg-bpim-overlay/40 px-3 py-2 flex flex-col gap-1"
              >
                <Skeleton className="h-2.5 w-10" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-96">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      </DashCard>

      <div className="flex flex-col gap-2">
        <div className="flex gap-1 rounded-lg border border-bpim-border bg-bpim-surface p-1">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="flex-1 h-8 rounded-md" />
          ))}
        </div>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    </div>
  );
}

export default SongDetailSkeleton;
