import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Grid from "@/components/ui/complex/layout/box/grid";
export function SongCardSkeleton() {
  return (
    <Flex asChild p={4} direction="col" gap={3} animate="pulse">
      <DashCard>
        <Flex align="start" justify="between" gap={2}>
          <Flex direction="col" gap={1.5} flex={1} minW={0}>
            <Swatch paint="track" shape="bar" h={3} w={20} />
            <Swatch paint="track" shape="bar" h={4} w="3/4" />
            <Flex gap={1.5}>
              <Swatch paint="track" shape="bar" h={5} w={20} />
              <Swatch paint="track" shape="bar" h={5} w={20} />
            </Flex>
          </Flex>
          <Flex direction="col" align="end" gap={1} shrink={0}>
            <Swatch paint="track" shape="bar" h={3} w={10} />
            <Swatch paint="track" shape="bar" h={5} w={14} />
            <Swatch paint="track" shape="bar" h={3} w={16} />
          </Flex>
        </Flex>
        <Flex align="center" justify="between">
          <Swatch paint="track" shape="bar" h={3} w={32} />
          <Swatch paint="track" shape="bar" h={3} w={20} />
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
              <Swatch paint="track" shape="bar" h={5} w={24} />
              <Swatch paint="track" shape="bar" h={5} w={28} />
            </Flex>
            <Swatch paint="track" shape="bar" h={3} w={36} />
          </Flex>
          <Swatch paint="track" shape="bar" h={8} w={44} />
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
