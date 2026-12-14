import { useMemo } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const TotalBpiHistorySkeleton = () => {
  // スケルトンのダミー棒グラフ高さをランダム生成する(表示専用・機能に影響しないため許容)
  const barHeights = useMemo(
    // eslint-disable-next-line react-hooks/purity
    () => Array.from({ length: 12 }, () => Math.random() * 40 + 10),
    [],
  );

  return (
    <DashboardCard className="h-105">
      <Skeleton className="mb-8 h-4 w-35" />

      <Inline
        position="relative"
        height="60"
        gap="none"
        align="end"
        justify="between"
        fullWidth
        paddingX="md"
        marginBottom="3xl"
      >
        {barHeights.map((h, i) => (
          <Stack key={i} gap="none" align="center" grow>
            <Skeleton
              className="w-1 rounded-t-sm opacity-30"
              style={{ height: `${h}%` }}
            />
          </Stack>
        ))}

        <div className="absolute left-10 right-10 top-30">
          <Skeleton className="h-0.5 w-full opacity-20" />
        </div>
      </Inline>

      <Inline
        gap="none"
        align="stretch"
        justify="between"
        paddingX="5xl"
        marginBottom="3xl"
      >
        <Skeleton className="h-2.5 w-10" />
        <Skeleton className="h-2.5 w-10" />
        <Skeleton className="h-2.5 w-10" />
      </Inline>

      <div className="px-2">
        <Skeleton className="h-7.5 w-full rounded-md" />
      </div>
    </DashboardCard>
  );
};

export default TotalBpiHistorySkeleton;
