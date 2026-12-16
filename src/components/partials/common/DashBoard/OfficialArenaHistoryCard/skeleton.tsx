import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const OfficialArenaHistoryCardSkeleton = () => (
  <DashCard>
    <Flex mb={4} align="center" justify="between">
      <Box asChild h={4} w={32}>
        <Skeleton />
      </Box>
      <Box asChild h={7} w={40} rounded="md">
        <Skeleton />
      </Box>
    </Flex>
    <Box asChild mb={6} h={3} w={56}>
      <Skeleton />
    </Box>
    {[0, 1, 2].map((i) => (
      <Box key={i} mb={4}>
        <Box asChild mb={2} h={3} w={20}>
          <Skeleton />
        </Box>
        <Box asChild h={36} w="full" rounded="lg">
          <Skeleton />
        </Box>
      </Box>
    ))}
  </DashCard>
);

export default OfficialArenaHistoryCardSkeleton;
