import { Skeleton } from "@/components/ui/skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Grid from "@/components/ui/complex/layout/box/grid";

const WinLossHistoryChartSkeleton = () => (
  <Box asChild h={36} w="full">
    <Skeleton />
  </Box>
);

/** ☆11・☆12 の勝敗カードの読み込み中表示 */
export const WinLossStatsSkeleton = () => (
  <Grid cols={{ base: 1, md: 2 }} gap={4}>
    {[11, 12].map((lv) => (
      <DashCard key={lv} gap={3}>
        <Box asChild h={4} w={16}>
          <Skeleton />
        </Box>
        <Box asChild h={14} w={40}>
          <Skeleton />
        </Box>
        <Box asChild h={6} w="full">
          <Skeleton />
        </Box>
        <WinLossHistoryChartSkeleton />
      </DashCard>
    ))}
  </Grid>
);

export default WinLossHistoryChartSkeleton;
