import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const ActivityCalendarSkeleton = () => {
  return (
    <Box asChild p={5}>
      <DashCard>
        <Box asChild mb={4} h={4} w={24}>
          <Skeleton />
        </Box>

        <Flex align="start" gap={2}>
          <Grid
            gap={0.75}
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
          <Box asChild h={23.75} flex={1} rounded="sm">
            <Skeleton />
          </Box>
        </Flex>

        <Flex mt={3} justify="end" gap={1}>
          <Box asChild h={3} w={20}>
            <Skeleton />
          </Box>
        </Flex>
      </DashCard>
    </Box>
  );
};

export default ActivityCalendarSkeleton;
