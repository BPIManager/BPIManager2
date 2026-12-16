import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const RivalWinLossSummarySkeleton = () => {
  return (
    <Flex direction="col" gap={4}>
      {[...Array(5)].map((_, i) => (
        <Flex key={i} direction="col" gap={1}>
          <Flex align="center" justify="between">
            <Flex align="center" gap={2}>
              <Box asChild h={5} w={5} rounded="full">
                <Skeleton />
              </Box>
              <Box asChild h={3} w={25}>
                <Skeleton />
              </Box>
            </Flex>
            <Box asChild h={2.5} w={10}>
              <Skeleton />
            </Box>
          </Flex>
          <Box asChild h={5} w="full" rounded="sm">
            <Skeleton />
          </Box>
        </Flex>
      ))}
    </Flex>
  );
};

export default RivalWinLossSummarySkeleton;
