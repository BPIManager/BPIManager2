import { useMemo } from "react";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <DashboardCard className="h-105">
      <Skeleton className="mb-8 h-4 w-45" />

      <Inline
        position="relative"
        height="65"
        gap="none"
        align="end"
        justify="between"
        fullWidth
        paddingX="md"
        marginBottom="3xl"
      >
        {bars.map((bar, i) => (
          <Stack key={i} gap="micro" align="center" justify="end" grow>
            <Skeleton
              className="w-2 rounded-sm opacity-20"
              style={{ height: `${bar.h1}%` }}
            />
            <Skeleton
              className="w-2 rounded-sm opacity-40"
              style={{ height: `${bar.h2}%` }}
            />
            <Skeleton
              className="w-2 rounded-sm opacity-20"
              style={{ height: `${bar.h3}%` }}
            />
          </Stack>
        ))}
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

export default BpiBoxStatsSkeleton;
