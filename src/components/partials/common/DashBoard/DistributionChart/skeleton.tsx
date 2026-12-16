import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface BaseSkeletonProps {
  count?: number;
  hasButton?: boolean;
}

const DistributionChartSkeleton = ({
  count = 9,
  hasButton = false,
}: BaseSkeletonProps) => {
  const heights = ["20%", "45%", "30%", "65%", "80%", "75%", "90%"];

  return (
    <DashCard gap={6}>
      <Flex align="center" justify="between">
        <Box asChild h={4} w={35}>
          <Skeleton />
        </Box>
        {hasButton && (
          <Box asChild h={7} w={25}>
            <Skeleton />
          </Box>
        )}
      </Flex>

      <Flex align="end" justify="between" gap={1} px={1}>
        {[...Array(count)].map((_, i) => (
          <Flex
            key={i}
            h={45}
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
              h={37.5}
              w="full"
              direction="col"
              align="center"
              justify="end"
              px={1}
              pb={6.25}
            >
              <Box asChild h={2.5} w="[80%]">
                <Skeleton />
              </Box>
              <Box asChild w="full" roundedT="[2px]">
                <Skeleton style={{ height: heights[i % heights.length] }} />
              </Box>
            </Flex>

            <Box h="px" w="full" bg="bpim-overlay/60" />

            <Flex h={7.5} align="center" justify="center">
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
