import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import { BPM_CONST } from "@/constants/iidx/bpmBands";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const BpmBpiSkeleton = () => (
  <DashCard gap={3}>
    <CardLeadSkeleton />
    <Flex direction="col" gap={3}>
      {BPM_CONST.BPM_BAND_ORDER.map((label) => (
        <Flex key={label} align="center" gap={2}>
          <Box asChild h={3} w={16}>
            <Skeleton />
          </Box>
          <Box asChild h={2.5} flex={1}>
            <Skeleton />
          </Box>
          <Box asChild h={3} w={10}>
            <Skeleton />
          </Box>
        </Flex>
      ))}
    </Flex>
  </DashCard>
);

export default BpmBpiSkeleton;
