import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const RivalSummarySkeleton = () => (
  <Inline
    minHeight="35"
    background="background-soft"
    mdPadding="2xl"
    gap="lg"
    align="stretch"
    justify="between"
    fullWidth
    radius="prominent"
    border="default"
    padding="lg"
    mdGap="3xl"
  >
    <Stack gap="xl" grow paddingY="xs">
      <Inline gap="lg" align="center" fullWidth>
        <Skeleton className="h-10 w-10 rounded-full md:h-12 md:w-12" />
        <Stack gap="md" grow>
          <Skeleton className="h-4 w-25" />
          <Inline gap="md" align="stretch">
            <Skeleton className="h-4 w-10 rounded-full" />
            <Skeleton className="h-3 w-16" />
          </Inline>
        </Stack>
        <Stack gap="xs" align="end">
          <Skeleton className="h-2.5 w-10" />
          <Skeleton className="h-6 w-14" />
        </Stack>
      </Inline>

      <Stack gap="md">
        <Inline gap="none" align="stretch" justify="between">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-3 w-12" />
        </Inline>
        <Skeleton className="h-1.5 w-full rounded-full" />
        <Inline gap="none" align="stretch" justify="between">
          <Skeleton className="h-2.5 w-10" />
          <Skeleton className="h-2.5 w-14" />
        </Inline>
      </Stack>
    </Stack>
    <Skeleton className="h-22.5 w-22.5 self-center rounded-xl sm:h-27.5 sm:w-27.5 md:h-32.5 md:w-32.5" />
  </Inline>
);

export default RivalSummarySkeleton;
