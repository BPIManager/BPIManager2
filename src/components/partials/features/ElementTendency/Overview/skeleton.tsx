import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Grid from "@/components/ui/complex/layout/box/grid";

function TendencyOverviewSkeleton() {
  return (
    <Grid gap={2} cols={{ "@3xl/tendency": 2 }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <Box asChild key={i} h={22} w="full">
          <Skeleton shape="control" />
        </Box>
      ))}
    </Grid>
  );
}

export default TendencyOverviewSkeleton;
