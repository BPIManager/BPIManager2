import { StatEntry } from "@/types/users/profile";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const BpiHistoryTable = ({ stats }: { stats: StatEntry[] }) => (
  <Flex direction="col" gap={1} w="full">
    <Grid cols="[1fr_2fr_2fr]" gap={3} padX="lg" padY="xs">
      <Text textStyle="label" tone="muted">
        Ver
      </Text>
      <Text textAlign="center" textStyle="label" tone="muted">
        Arena
      </Text>
      <Text textAlign="right" textStyle="label" tone="muted">
        Total BPI
      </Text>
    </Grid>

    <Flex direction="col" gap={1.5}>
      {stats.map((stat) => (
        <Surface
          display="grid"
          padding="sm"
          interactive
          key={stat.version}
          cols="[1fr_2fr_2fr]"
          align="center"
          gap={3}
        >
          <Text textStyle="bodyStrong" numeric tone="muted">
            {stat.version}
          </Text>
          <Flex justify="center">
            <ArenaClassBadge arenaClass={stat.arenaClass} size="sm" />
          </Flex>
          <Text textAlign="right" textStyle="bodyStrong" numeric tone="primary">
            {stat.totalBpi != null ? stat.totalBpi.toFixed(2) : "-"}
          </Text>
        </Surface>
      ))}
    </Flex>
  </Flex>
);

export default BpiHistoryTable;
