import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const BpiOptimizerSkeleton = () => (
  <Flex direction="col" gap={3}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Flex
        key={i}
        align="center"
        gap={3}
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={3}
      >
        <Box asChild h={7} w={7} shrink={0}>
          <Skeleton shape="circle" />
        </Box>
        <Flex direction="col" gap={1.5} flex={1} minW={0}>
          <Box asChild h={4} w="3/5">
            <Skeleton />
          </Box>
          <Box asChild h={3} w="2/5">
            <Skeleton />
          </Box>
        </Flex>
        <Flex direction="col" gap={1} align="end" shrink={0}>
          <Box asChild h={3} w={20}>
            <Skeleton />
          </Box>
          <Box asChild h={3} w={16}>
            <Skeleton />
          </Box>
        </Flex>
      </Flex>
    ))}
  </Flex>
);

export default BpiOptimizerSkeleton;
