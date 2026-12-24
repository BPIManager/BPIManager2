import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const LogNavigatorSkeleton = () => (
  <Flex align="center" justify="between" gap={2} h={11}>
    <Box asChild h={8} w={16}>
      <Skeleton />
    </Box>
    <Box asChild h={8} w={24}>
      <Skeleton />
    </Box>
    <Box asChild h={8} w={16}>
      <Skeleton />
    </Box>
  </Flex>
);

export default LogNavigatorSkeleton;
