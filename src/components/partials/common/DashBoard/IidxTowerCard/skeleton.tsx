import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const IidxTowerCardSkeleton = () => (
  <DashCard gap={3}>
    <CardLeadSkeleton />
    <Flex direction="col" gap={3}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Flex key={i} align="center" justify="between">
          <Box asChild h={3} w={24}>
            <Skeleton />
          </Box>
          <Box asChild h={3} w={20}>
            <Skeleton />
          </Box>
          <Box asChild h={3} w={20}>
            <Skeleton />
          </Box>
        </Flex>
      ))}
    </Flex>
  </DashCard>
);

export default IidxTowerCardSkeleton;
