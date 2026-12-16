import { StatEntry } from "@/types/users/profile";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const BpiHistoryTable = ({ stats }: { stats: StatEntry[] }) => (
  <Flex direction="col" gap={1} w="full">
    <Grid cols="[1fr_2fr_2fr]" gap={3} px={4} py={1}>
      <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
        Ver
      </Text>
      <Text
        textAlign="center"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        Arena
      </Text>
      <Text
        textAlign="right"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        Total BPI
      </Text>
    </Grid>

    <Flex direction="col" gap={1.5}>
      {stats.map((stat) => (
        <Grid
          key={stat.version}
          cols="[1fr_2fr_2fr]"
          align="center"
          gap={3}
          rounded="lg"
          border
          borderColor="bpim-border"
          bg="bpim-surface-2/60"
          p={2}
          px={4}
          transition="colors"
          _hover={{ bg: "bpim-overlay" }}
        >
          <Text
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
          >
            {stat.version}
          </Text>
          <Flex justify="center">
            <ArenaClassBadge arenaClass={stat.arenaClass} size="sm" />
          </Flex>
          <Text
            textAlign="right"
            fontFamily="mono"
            fontSize="xs"
            fontWeight="black"
            color="bpim-primary"
          >
            {stat.totalBpi != null ? stat.totalBpi.toFixed(2) : "-"}
          </Text>
        </Grid>
      ))}
    </Flex>
  </Flex>
);

export default BpiHistoryTable;
