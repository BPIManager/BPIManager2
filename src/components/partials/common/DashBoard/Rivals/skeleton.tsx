import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const RivalWinLossSummarySkeleton = () => {
  return (
    <Stack gap="xl">
      {[...Array(5)].map((_, i) => (
        <Stack key={i} gap="xs">
          <Inline gap="none" align="center" justify="between">
            <Inline gap="md" align="center">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-3 w-25" />
            </Inline>
            <Skeleton className="h-2.5 w-10" />
          </Inline>
          <Skeleton className="h-5 w-full rounded-sm" />
        </Stack>
      ))}
    </Stack>
  );
};

export default RivalWinLossSummarySkeleton;
