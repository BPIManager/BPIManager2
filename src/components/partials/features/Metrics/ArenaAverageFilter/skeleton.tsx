import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const ArenaAverageFilterSkeleton = () => (
  <Box asChild p={4}>
    <DashCard>
      <Flex
        direction={{ base: "col", md: "row" }}
        gap={{ base: 6, md: 10 }}
        align={{ md: "start" }}
      >
        <Flex direction="col" gap={2} minW={{ base: "full", md: 60 }}>
          <Box asChild h={3} w={16}>
            <Skeleton />
          </Box>
          <Box asChild h={9} w="full" rounded="md">
            <Skeleton />
          </Box>
        </Flex>
        <Flex direction="col" gap={2}>
          <Box asChild h={3} w={12}>
            <Skeleton />
          </Box>
          <Flex h={9} align="center" gap={8}>
            <Flex align="center" gap={2}>
              <Box asChild h={4} w={4} rounded="full">
                <Skeleton />
              </Box>
              <Box asChild h={4} w={8}>
                <Skeleton />
              </Box>
            </Flex>
            <Flex align="center" gap={2}>
              <Box asChild h={4} w={4} rounded="full">
                <Skeleton />
              </Box>
              <Box asChild h={4} w={8}>
                <Skeleton />
              </Box>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </DashCard>
  </Box>
);

export default ArenaAverageFilterSkeleton;
