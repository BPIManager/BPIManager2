import CardLeadSkeleton from "@/components/ui/complex/layout/card-lead/card-lead-skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Flex from "@/components/ui/complex/layout/box/flex";

interface BaseSkeletonProps {
  count?: number;
}

const DistributionChartSkeleton = ({
  count = 9,
}: BaseSkeletonProps) => {
  const heights = ["20%", "45%", "30%", "65%", "80%", "75%", "90%"];

  return (
    <DashCard gap={3}>
      <CardLeadSkeleton />

      <Flex align="end" justify="between" gap={1} padX="xs">
        {[...Array(count)].map((_, i) => (
          <Flex
            key={i}
            h={37}
            minW={0}
            maxW={15}
            flex={1}
            direction="col"
            align="stretch"
            gap={0}
          >
            <Flex
              gap={1}
              position="relative"
              h={31}
              w="full"
              direction="col"
              align="center"
              justify="end"
              padX="xs"
            >
              <Box asChild h={2.5} w="[80%]">
                <Skeleton />
              </Box>
              <Box asChild w="full">
                <Skeleton style={{ height: heights[i % heights.length] }} />
              </Box>
            </Flex>

            <Swatch paint="track" shape="square" h="px" w="full" />

            <Flex h={6} align="center" justify="center">
              <Box asChild h={2.5} w="[70%]">
                <Skeleton />
              </Box>
            </Flex>
          </Flex>
        ))}
      </Flex>
    </DashCard>
  );
};

export default DistributionChartSkeleton;
