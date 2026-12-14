import { Skeleton } from "@/components/ui/skeleton";
import { Grid } from "@/components/ui/complex/layout/layout";

function TendencyOverviewSkeleton() {
  return (
    <Grid queryColumns={2} queryName="tendency" queryAt="3xl" gap="md">
      {Array.from({ length: 10 }).map((_, i) => (
        <Skeleton key={i} className="h-22 w-full rounded-lg" />
      ))}
    </Grid>
  );
}

export default TendencyOverviewSkeleton;
