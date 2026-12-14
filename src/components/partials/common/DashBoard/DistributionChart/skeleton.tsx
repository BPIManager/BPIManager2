import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <DashboardCard>
      <Inline gap="none" align="center" justify="between" marginBottom="3xl">
        <Skeleton className="h-4 w-35" />
        {hasButton && <Skeleton className="h-7 w-25 rounded-md" />}
      </Inline>

      <Inline gap="xs" align="end" justify="between" paddingX="xs">
        {[...Array(count)].map((_, i) => (
          <Stack
            key={i}
            height="45"
            maxWidth="15"
            gap="none"
            align="stretch"
            minWidth="0"
            grow
          >
            <Stack
              position="relative"
              height="37.5"
              paddingBottom="6.25"
              gap="none"
              align="center"
              justify="end"
              fullWidth
              paddingX="xs"
            >
              <Skeleton className="mb-1 h-2.5 w-[80%]" />
              <Skeleton
                className="w-full rounded-t-[2px]"
                style={{ height: heights[i % heights.length] }}
              />
            </Stack>

            <div className="h-px w-full bg-bpim-overlay/60" />

            <Inline height="7.5" gap="none" align="center" justify="center">
              <Skeleton className="h-2.5 w-[70%]" />
            </Inline>
          </Stack>
        ))}
      </Inline>
    </DashboardCard>
  );
};

export default DistributionChartSkeleton;
