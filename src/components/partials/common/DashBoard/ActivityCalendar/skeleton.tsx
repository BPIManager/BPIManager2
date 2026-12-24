import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const ActivityCalendarSkeleton = () => {
  return (
    <DashCard gap={3}>
      <CardLeadSkeleton />

      <Flex align="start" gap={2}>
        <Grid
          gap={0.5}
          style={{
            gridTemplateRows: "repeat(7, 11px)",
            marginTop: "2px",
          }}
        >
          <Box h={2.75} />
          <Box asChild h={2.75} w={6}>
            <Skeleton />
          </Box>
          <Box h={2.75} />
          <Box asChild h={2.75} w={6}>
            <Skeleton />
          </Box>
          <Box h={2.75} />
          <Box asChild h={2.75} w={6}>
            <Skeleton />
          </Box>
          <Box h={2.75} />
        </Grid>
        <Box asChild h={23.75} flex={1}>
          <Skeleton />
        </Box>
      </Flex>

      <Flex justify="end" gap={1}>
        <Box asChild h={3} w={20}>
          <Skeleton />
        </Box>
      </Flex>
    </DashCard>
  );
};

export default ActivityCalendarSkeleton;
