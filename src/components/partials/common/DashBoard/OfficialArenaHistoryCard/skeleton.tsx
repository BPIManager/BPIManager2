import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const OfficialArenaHistoryCardSkeleton = () => (
  <DashCard gap={6}>
    <Flex align="center" justify="between">
      <Box asChild h={4} w={32}>
        <Skeleton />
      </Box>
      <Box asChild h={7} w={40}>
        <Skeleton />
      </Box>
    </Flex>
    <Box asChild h={3} w={56}>
      <Skeleton />
    </Box>
    {[0, 1, 2].map((i) => (
      <Flex direction="col" gap={2} key={i} mb={4}>
        <Box asChild h={3} w={20}>
          <Skeleton />
        </Box>
        <Box asChild h={36} w="full">
          <Skeleton shape="control" />
        </Box>
      </Flex>
    ))}
  </DashCard>
);

export default OfficialArenaHistoryCardSkeleton;
