import { Skeleton } from "@/components/ui/skeleton";
import LogNavigatorSkeleton from "../LogsNav/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const LogsDetailContentSkeleton = () => {
  return (
    <Flex direction="col" gap={6} w="full">
      <LogNavigatorSkeleton />

      <Flex direction="col" gap={6}>
        <Flex gap={2}>
          <Box asChild h={10} w="1/2">
            <Skeleton />
          </Box>
          <Box asChild h={10} w="1/2">
            <Skeleton />
          </Box>
        </Flex>

        <Flex direction="col" gap={4}>
          <Box asChild h={50} w="full">
            <Skeleton shape="card" />
          </Box>
          <Box asChild h={75} w="full">
            <Skeleton shape="card" />
          </Box>
          <Grid cols={{ base: 1, lg: 2 }} gap={4}>
            <Box asChild h={75}>
              <Skeleton shape="card" />
            </Box>
            <Box asChild h={75}>
              <Skeleton shape="card" />
            </Box>
          </Grid>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default LogsDetailContentSkeleton;
