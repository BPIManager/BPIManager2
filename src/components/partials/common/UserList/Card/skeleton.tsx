import { Skeleton } from "@/components/ui/skeleton";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const UserRecommendationCardSkeleton = () => {
  return (
    <Inline
      minHeight="35"
      background="background-soft"
      mdMinHeight="45"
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
      <Stack gap="lg" justify="start" grow paddingY="xs" mdGap="xl">
        <Inline gap="lg" align="center" fullWidth>
          <Skeleton className="h-10 w-10 rounded-full md:h-12 md:w-12" />
          <Stack gap="md" grow>
            <Skeleton className="h-3.5 w-[60%]" />
            <Skeleton className="h-2.5 w-[40%]" />
          </Stack>
        </Inline>
        <div className="w-full">
          <Skeleton className="mb-2 h-2 w-7.5" />
          <Inline gap="md" align="end">
            <Skeleton className="h-6 w-15" />
            <Skeleton className="h-3 w-7.5" />
          </Inline>
        </div>
        <div className="w-full">
          <Skeleton className="mb-2 h-2 w-10" />
          <Skeleton className="h-2.5 w-full" />
        </div>
      </Stack>
      <Skeleton className="h-25 w-25 self-center rounded-xl sm:h-30 sm:w-30 md:h-35 md:w-35" />
    </Inline>
  );
};

export default UserRecommendationCardSkeleton;
