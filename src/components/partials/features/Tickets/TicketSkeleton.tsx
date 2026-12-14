import { Stack, Inline, Grid } from "@/components/ui/complex/layout/layout";
export function SongCardSkeleton() {
  return (
    <Stack
      animation="pulse"
      gap="lg"
      radius="lg"
      border="default"
      surface="base"
      padding="xl"
    >
      <Inline gap="md" align="start" justify="between">
        <Stack gap="sm" grow minWidth="0">
          <div className="h-3 w-20 rounded bg-bpim-overlay" />
          <div className="h-4 w-3/4 rounded bg-bpim-overlay" />
          <Inline gap="sm" align="stretch">
            <div className="h-5 w-20 rounded bg-bpim-overlay" />
            <div className="h-5 w-20 rounded bg-bpim-overlay" />
          </Inline>
        </Stack>
        <Stack gap="xs" align="end" noShrink>
          <div className="h-3 w-10 rounded bg-bpim-overlay" />
          <div className="h-5 w-14 rounded bg-bpim-overlay" />
          <div className="h-3 w-16 rounded bg-bpim-overlay" />
        </Stack>
      </Inline>
      <Inline gap="none" align="center" justify="between">
        <div className="h-3 w-32 rounded bg-bpim-overlay" />
        <div className="h-3 w-20 rounded bg-bpim-overlay" />
      </Inline>
    </Stack>
  );
}

export function TicketCardSkeleton() {
  return (
    <Stack
      animation="pulse"
      gap="xl"
      radius="card"
      border="default"
      surface="background"
      padding="2xl"
    >
      <Inline gap="lg" wrap align="center" justify="between">
        <Stack gap="md">
          <Inline gap="md" align="center">
            <div className="h-5 w-24 rounded bg-bpim-overlay" />
            <div className="h-5 w-28 rounded bg-bpim-overlay" />
          </Inline>
          <div className="h-3 w-36 rounded bg-bpim-overlay" />
        </Stack>
        <div className="h-8 w-44 rounded bg-bpim-overlay" />
      </Inline>
      <Grid gap="lg" columns={1} smColumns={2} xlColumns={3}>
        {Array.from({ length: 6 }).map((_, i) => (
          <SongCardSkeleton key={i} />
        ))}
      </Grid>
    </Stack>
  );
}
