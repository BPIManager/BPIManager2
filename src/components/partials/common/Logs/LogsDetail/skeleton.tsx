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
        <Flex gap={2} mb={4}>
          <Box asChild h={10} w="1/2" rounded="md">
            <Skeleton />
          </Box>
          <Box asChild h={10} w="1/2" rounded="md">
            <Skeleton />
          </Box>
        </Flex>

        <Box asChild h={20} w="full" rounded="xl">
          <Skeleton />
        </Box>

        <Grid cols={{ base: 1, md: 3 }} gap={4}>
          <Box asChild h={25} rounded="xl">
            <Skeleton />
          </Box>
          <Box asChild h={25} rounded="xl">
            <Skeleton />
          </Box>
          <Box asChild h={25} rounded="xl">
            <Skeleton />
          </Box>
        </Grid>

        <Grid cols={{ base: 1, lg: 2 }} gap={4}>
          <Box asChild h={75} rounded="xl">
            <Skeleton />
          </Box>
          <Box asChild h={75} rounded="xl">
            <Skeleton />
          </Box>
        </Grid>

        <Flex direction="col" gap={4}>
          <Box asChild h={50} w="full" rounded="xl">
            <Skeleton />
          </Box>
          <Box asChild h={50} w="full" rounded="xl">
            <Skeleton />
          </Box>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default LogsDetailContentSkeleton;
