import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

function SongTabSkeleton() {
  return (
    <Flex direction="col" gap={6}>
      <Box asChild h={30} rounded="lg">
        <Skeleton />
      </Box>
      <Box asChild h={64} rounded="lg">
        <Skeleton />
      </Box>
    </Flex>
  );
}

export default SongTabSkeleton;
