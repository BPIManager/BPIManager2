import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
export function SongCardSkeleton() {
  return (
    <Flex asChild p={4} direction="col" gap={3} animate="pulse">
      <DashCard>
        <Flex align="start" justify="between" gap={2}>
          <Flex direction="col" gap={1.5} flex={1} minW={0}>
            <Box h={3} w={20} rounded bg="bpim-overlay" />
            <Box h={4} w="3/4" rounded bg="bpim-overlay" />
            <Flex gap={1.5}>
              <Box h={5} w={20} rounded bg="bpim-overlay" />
              <Box h={5} w={20} rounded bg="bpim-overlay" />
            </Flex>
          </Flex>
          <Flex direction="col" align="end" gap={1} shrink={0}>
            <Box h={3} w={10} rounded bg="bpim-overlay" />
            <Box h={5} w={14} rounded bg="bpim-overlay" />
            <Box h={3} w={16} rounded bg="bpim-overlay" />
          </Flex>
        </Flex>
        <Flex align="center" justify="between">
          <Box h={3} w={32} rounded bg="bpim-overlay" />
          <Box h={3} w={20} rounded bg="bpim-overlay" />
        </Flex>
      </DashCard>
    </Flex>
  );
}

export function TicketCardSkeleton() {
  return (
    <Flex asChild direction="col" gap={4} animate="pulse">
      <DashCard>
        <Flex align="center" justify="between" wrap="wrap" gap={3}>
          <Flex direction="col" gap={2}>
            <Flex align="center" gap={2}>
              <Box h={5} w={24} rounded bg="bpim-overlay" />
              <Box h={5} w={28} rounded bg="bpim-overlay" />
            </Flex>
            <Box h={3} w={36} rounded bg="bpim-overlay" />
          </Flex>
          <Box h={8} w={44} rounded bg="bpim-overlay" />
        </Flex>
        <Grid cols={{ base: 1, sm: 2, xl: 3 }} gap={3}>
          {Array.from({ length: 6 }).map((_, i) => (
            <SongCardSkeleton key={i} />
          ))}
        </Grid>
      </DashCard>
    </Flex>
  );
}
