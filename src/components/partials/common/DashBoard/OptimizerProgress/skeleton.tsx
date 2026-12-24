import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const OptimizerProgressSkeleton = () => (
  <DashCard gap={3}>
    <CardLeadSkeleton />
    <Flex direction="col" gap={3}>
      {[0, 1, 2].map((i) => (
        <Flex key={i} direction="col" gap={1.5}>
          <Box asChild h={3} w={40}>
            <Skeleton />
          </Box>
          <Box asChild h={2} w="full">
            <Skeleton shape="circle" />
          </Box>
        </Flex>
      ))}
    </Flex>
  </DashCard>
);

export default OptimizerProgressSkeleton;
