import { Skeleton } from "@/components/ui/skeleton";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

function SongDetailSkeleton() {
  return (
    <Stack gap="xl">
      <Stack
        gap="xl"
        radius="card"
        border="default"
        surface="base"
        padding="xl"
        rowAt="sm"
        rowAlign="start"
      >
        <Stack gap="lg" grow>
          <Stack gap="md">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-5 w-20" />
          </Stack>

          <Grid gap="md" columns={2}>
            {[...Array(4)].map((_, i) => (
              <Stack
                key={i}
                background="overlay-soft"
                gap="xs"
                radius="lg"
                border="default"
                paddingX="lg"
                paddingY="md"
              >
                <Skeleton className="h-2.5 w-10" />
                <Skeleton className="h-4 w-16" />
              </Stack>
            ))}
          </Grid>
        </Stack>

        <Stack smWidth="96" gap="md" fullWidth noShrink>
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </Stack>
      </Stack>

      <Stack gap="md">
        <Inline
          gap="xs"
          align="stretch"
          radius="lg"
          border="default"
          surface="base"
          padding="xs"
        >
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="flex-1 h-8 rounded-md" />
          ))}
        </Inline>
        <Skeleton className="h-48 w-full rounded-xl" />
      </Stack>
    </Stack>
  );
}

export default SongDetailSkeleton;
