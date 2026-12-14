import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";

const RadarSkeleton = () => {
  return (
    <DashboardCard>
      <Skeleton className="mb-4 h-3.5 w-25" />

      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
        <div className="flex h-75 items-center justify-center">
          <div className="relative h-50 w-50">
            <div className="absolute inset-0 rounded-full border border-bpim-border" />
            <div className="absolute inset-7.5 rounded-full border border-bpim-border" />
            <div className="absolute inset-15 rounded-full border border-bpim-border" />
            <div
              className="h-full w-full bg-bpim-primary/10"
              style={{
                clipPath:
                  "polygon(50% 10%, 90% 40%, 80% 80%, 30% 90%, 10% 50%)",
              }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-9 w-full rounded-md" />
          ))}
        </div>
      </div>
    </DashboardCard>
  );
};

export default RadarSkeleton;
