import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const GlobalRankingContainerSkeleton = () => {
  return (
    <Flex direction="col" gap={2}>
      <Flex gap={3} mb={4}>
        <Box asChild h={9} flex={1}>
          <Skeleton />
        </Box>
        <Box asChild h={9} flex={1}>
          <Skeleton />
        </Box>
      </Flex>
      <Flex mt={2} direction="col" gap={1.5}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Box asChild key={i} h={12} w="full">
            <Skeleton shape="control" />
          </Box>
        ))}
      </Flex>
    </Flex>
  );
};

export default GlobalRankingContainerSkeleton;
