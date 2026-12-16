import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const CurrentBpiSkeleton = () => (
  <DashCard>
    <Flex align="start" justify="between">
      <Box asChild h={3} w={20}>
        <Skeleton />
      </Box>
      <Box asChild size={7}>
        <Skeleton shape="control" />
      </Box>
    </Flex>

    <Flex mt={4} direction="row" align="end" gap={8}>
      <Box asChild h={{ base: 12, md: 14 }} w={{ base: 32, md: 44 }}>
        <Skeleton />
      </Box>
      <Flex direction="col" gap={2}>
        <Box asChild h={3} w={16}>
          <Skeleton />
        </Box>
        <Box asChild h={7} w={24}>
          <Skeleton />
        </Box>
      </Flex>
    </Flex>

    <Box mt={5}>
      <Box asChild h={10.5} w="full">
        <Skeleton shape="control" />
      </Box>
    </Box>
  </DashCard>
);

export default CurrentBpiSkeleton;
