import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const WinLossHistoryChartSkeleton = () => (
  <Flex mt={3} direction="col" gap={2}>
    <Flex align="center" gap={3}>
      <Box asChild h={2} w={2} rounded="sm">
        <Skeleton />
      </Box>
      <Box asChild h={2} w={12}>
        <Skeleton />
      </Box>
      <Box asChild h={2} w={2} rounded="sm">
        <Skeleton />
      </Box>
      <Box asChild h={2} w={12}>
        <Skeleton />
      </Box>
    </Flex>
    <Box asChild h={36} w="full" rounded="md">
      <Skeleton />
    </Box>
  </Flex>
);

/** WIN / LOSS STATS 全体（見出し + LEVEL 11/12 のカード）の読み込み中表示 */
export const WinLossStatsSkeleton = () => (
  <Flex direction="col" gap={3}>
    <Flex align="center" gap={2}>
      <Box asChild h={3} w={3} rounded="sm">
        <Skeleton />
      </Box>
      <Box asChild h={2.5} w={28}>
        <Skeleton />
      </Box>
    </Flex>
    <Grid cols={{ base: 1, sm: 2 }} gap={4}>
      {[11, 12].map((lv) => (
        <Box
          key={lv}
          rounded="xl"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/40"
          p={4}
        >
          <Flex mb={3} align="center" justify="between">
            <Box asChild h={3} w={16}>
              <Skeleton />
            </Box>
            <Box asChild h={2.5} w={10}>
              <Skeleton />
            </Box>
          </Flex>
          <Flex align="center" justify="around">
            {[0, 1, 2].map((i) => (
              <Flex key={i} direction="col" align="center" gap={1}>
                <Box asChild h={5} w={8}>
                  <Skeleton />
                </Box>
                <Box asChild h={2} w={6}>
                  <Skeleton />
                </Box>
              </Flex>
            ))}
          </Flex>
          <Box asChild mt={3} h={0.5} w="full" rounded="full">
            <Skeleton />
          </Box>
          <WinLossHistoryChartSkeleton />
        </Box>
      ))}
    </Grid>
  </Flex>
);

export default WinLossHistoryChartSkeleton;
