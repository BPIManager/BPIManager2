import { useMemo } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const TotalBpiHistorySkeleton = () => {
  // スケルトンのダミー棒グラフ高さをランダム生成する(表示専用・機能に影響しないため許容)
  const barHeights = useMemo(
    // eslint-disable-next-line react-hooks/purity
    () => Array.from({ length: 12 }, () => Math.random() * 40 + 10),
    [],
  );

  return (
    <Box asChild h={105}>
      <DashCard>
        <Box asChild mb={8} h={4} w={35}>
          <Skeleton />
        </Box>

        <Flex
          position="relative"
          mb={6}
          h={60}
          w="full"
          align="end"
          justify="between"
          px={2}
        >
          {barHeights.map((h, i) => (
            <Flex key={i} flex={1} direction="col" align="center">
              <Box asChild w={1} roundedT="sm" opacity={30}>
                <Skeleton style={{ height: `${h}%` }} />
              </Box>
            </Flex>
          ))}

          <Box position="absolute" left={10} right={10} top={30}>
            <Box asChild h={0.5} w="full" opacity={20}>
              <Skeleton />
            </Box>
          </Box>
        </Flex>

        <Flex mb={6} justify="between" px={10}>
          <Box asChild h={2.5} w={10}>
            <Skeleton />
          </Box>
          <Box asChild h={2.5} w={10}>
            <Skeleton />
          </Box>
          <Box asChild h={2.5} w={10}>
            <Skeleton />
          </Box>
        </Flex>

        <Box px={2}>
          <Box asChild h={7.5} w="full" rounded="md">
            <Skeleton />
          </Box>
        </Box>
      </DashCard>
    </Box>
  );
};

export default TotalBpiHistorySkeleton;
