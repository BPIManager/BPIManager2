import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function SongChartSkeleton() {
  return (
    <Flex direction="col" gap={4}>
      <Box asChild h={96} w="full">
        <Skeleton shape="card" />
      </Box>
      <Box asChild h={96} w="full">
        <Skeleton shape="control" />
      </Box>
    </Flex>
  );
}

export default SongChartSkeleton;
