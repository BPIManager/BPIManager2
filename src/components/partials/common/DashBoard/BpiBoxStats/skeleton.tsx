import { useMemo } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const BpiBoxStatsSkeleton = () => {
  // スケルトンのダミー棒グラフ高さをランダム生成する(表示専用・機能に影響しないため許容)
  const bars = useMemo(
    () =>
      Array.from({ length: 14 }, () => ({
        // eslint-disable-next-line react-hooks/purity
        h1: Math.random() * 30 + 5,
        // eslint-disable-next-line react-hooks/purity
        h2: Math.random() * 20 + 10,
        // eslint-disable-next-line react-hooks/purity
        h3: Math.random() * 15 + 5,
      })),
    [],
  );

  return (
    <Box asChild h={105}>
      <DashCard>
        <Box asChild mb={8} h={4} w={45}>
          <Skeleton />
        </Box>

        <Flex
          position="relative"
          mb={6}
          h={65}
          w="full"
          align="end"
          justify="between"
          px={2}
        >
          {bars.map((bar, i) => (
            <Flex
              key={i}
              flex={1}
              direction="col"
              align="center"
              justify="end"
              gap={0.5}
            >
              <Box asChild w={2} rounded="sm" opacity={20}>
                <Skeleton style={{ height: `${bar.h1}%` }} />
              </Box>
              <Box asChild w={2} rounded="sm" opacity={40}>
                <Skeleton style={{ height: `${bar.h2}%` }} />
              </Box>
              <Box asChild w={2} rounded="sm" opacity={20}>
                <Skeleton style={{ height: `${bar.h3}%` }} />
              </Box>
            </Flex>
          ))}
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

export default BpiBoxStatsSkeleton;
