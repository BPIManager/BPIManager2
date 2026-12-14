"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Grid, Stack, Inline } from "@/components/ui/complex/layout/layout";

const SongItemSkeleton = () => {
  return (
    <div className="mb-2 w-full border-l-4 border-bpim-border bg-bpim-surface-2/60">
      <Grid templateColumns="auto-row" gap="xs">
        <Stack gap="md" paddingX="lg" paddingY="md">
          <Skeleton className="h-3.5 w-[60%]" />

          <Inline gap="lg" align="center" marginTop="xs">
            <Skeleton className="h-4.5 w-6 rounded-sm" />
            <Skeleton className="h-3 w-25" />
          </Inline>
        </Stack>

        <Inline
          background="background-faint"
          lgPadding="xl"
          gap="none"
          align="center"
          padding="md"
        >
          <Inline gap="xl" align="center">
            <Stack gap="xs" align="end">
              <Skeleton className="h-2 w-4" />
              <Skeleton className="h-5 w-10" />
            </Stack>
            <Stack gap="xs" align="end">
              <Skeleton className="h-2 w-4" />
              <Skeleton className="h-5 w-11" />
            </Stack>
          </Inline>
        </Inline>
      </Grid>
    </div>
  );
};

const SongListSkeleton = () => {
  return (
    <div className="w-full p-2">
      {Array.from({ length: 15 }).map((_, i) => (
        <SongItemSkeleton key={i} />
      ))}
    </div>
  );
};

export default SongListSkeleton;
