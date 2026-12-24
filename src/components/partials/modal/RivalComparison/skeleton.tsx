import { Skeleton } from "@/components/ui/skeleton";
import { WinLossStatsSkeleton } from "@/components/partials/common/WinLossStats/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

export const RivalHeaderSkeleton = () => (
  <Flex
    w="full"
    direction={{ base: "col", md: "row" }}
    align={{ md: "center" }}
    gap={3}
  >
    <Flex flex={1} align="center" gap={3}>
      <Box asChild h={12} w={12} shrink={0}>
        <Skeleton shape="circle" />
      </Box>
      <Flex flex={1} direction="col" gap={2}>
        <Box asChild h={6} w={32}>
          <Skeleton />
        </Box>
        <Box asChild h={4} w={48}>
          <Skeleton />
        </Box>
      </Flex>
    </Flex>
    <Box asChild h={9} w={{ base: "full", md: 28 }}>
      <Skeleton shape="circle" />
    </Box>
  </Flex>
);

export const RivalBodySkeleton = () => (
  <>
    <WinLossStatsSkeleton />
    <Box asChild h={75} w="full">
      <Skeleton shape="card" />
    </Box>
  </>
);
