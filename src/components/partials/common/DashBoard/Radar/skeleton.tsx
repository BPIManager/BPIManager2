import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

const RadarSkeleton = () => {
  return (
    <DashboardCard>
      <Skeleton className="mb-4 h-3.5 w-25" />

      <Grid gap="4xl" align="center" columns={1} mdColumns={2}>
        <Inline height="75" gap="none" align="center" justify="center">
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
        </Inline>

        <Stack gap="md">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-9 w-full rounded-md" />
          ))}
        </Stack>
      </Grid>
    </DashboardCard>
  );
};

export default RadarSkeleton;
