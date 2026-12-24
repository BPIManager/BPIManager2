import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const OfficialArenaHistoryCardSkeleton = () => (
  <DashCard gap={3}>
    <CardLeadSkeleton />
    {[0, 1, 2].map((i) => (
      <Flex direction="col" gap={2} key={i}>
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
