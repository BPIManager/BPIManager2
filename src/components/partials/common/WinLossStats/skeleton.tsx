import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";

const WinLossHistoryChartSkeleton = () => (
  <Stack gap="md" marginTop="lg">
    <Inline gap="lg" align="center">
      <Skeleton className="h-2 w-2 rounded-sm" />
      <Skeleton className="h-2 w-12" />
      <Skeleton className="h-2 w-2 rounded-sm" />
      <Skeleton className="h-2 w-12" />
    </Inline>
    <Skeleton className="h-36 w-full rounded-md" />
  </Stack>
);

/** WIN / LOSS STATS 全体（見出し + LEVEL 11/12 のカード）の読み込み中表示 */
export const WinLossStatsSkeleton = () => (
  <Stack gap="lg">
    <Inline gap="md" align="center">
      <Skeleton className="h-3 w-3 rounded-sm" />
      <Skeleton className="h-2.5 w-28" />
    </Inline>
    <Grid gap="xl" columns={1} smColumns={2}>
      {[11, 12].map((lv) => (
        <div
          key={lv}
          className="rounded-xl border border-bpim-border bg-bpim-surface-2/40 p-4"
        >
          <Inline gap="none" align="center" justify="between" marginBottom="lg">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-2.5 w-10" />
          </Inline>
          <Inline gap="none" align="center" justify="around">
            {[0, 1, 2].map((i) => (
              <Stack key={i} gap="xs" align="center">
                <Skeleton className="h-5 w-8" />
                <Skeleton className="h-2 w-6" />
              </Stack>
            ))}
          </Inline>
          <Skeleton className="mt-3 h-0.5 w-full rounded-full" />
          <WinLossHistoryChartSkeleton />
        </div>
      ))}
    </Grid>
  </Stack>
);

export default WinLossHistoryChartSkeleton;
