import { StatEntry } from "@/types/users/profile";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

const BpiHistoryTable = ({ stats }: { stats: StatEntry[] }) => (
  <Stack gap="xs" fullWidth>
    <Grid templateColumns="profile-stats" gap="lg" paddingX="xl" paddingY="xs">
      <Text
        variant="inherit"
        size="9px"
        weight="bold"
        color="muted"
        tracking="widest"
        transform="uppercase"
      >
        Ver
      </Text>
      <Text
        variant="inherit"
        size="9px"
        weight="bold"
        color="muted"
        align="center"
        tracking="widest"
        transform="uppercase"
      >
        Arena
      </Text>
      <Text
        variant="inherit"
        size="9px"
        weight="bold"
        color="muted"
        align="right"
        tracking="widest"
        transform="uppercase"
      >
        Total BPI
      </Text>
    </Grid>

    <Stack gap="sm">
      {stats.map((stat) => (
        <Grid
          key={stat.version}
          templateColumns="profile-stats"
          transition="colors"
          hoverBackground="overlay-base"
          gap="lg"
          align="center"
          radius="lg"
          border="default"
          surface="subtle"
          padding="md"
          paddingX="xl"
        >
          <Text variant="muted-strong-small" family="mono">
            {stat.version}
          </Text>
          <Inline gap="none" align="stretch" justify="center">
            <ArenaClassBadge arenaClass={stat.arenaClass} size="sm" />
          </Inline>
          <Text
            variant="inherit"
            size="xs"
            weight="black"
            color="primary"
            align="right"
            family="mono"
          >
            {stat.totalBpi != null ? stat.totalBpi.toFixed(2) : "-"}
          </Text>
        </Grid>
      ))}
    </Stack>
  </Stack>
);

export default BpiHistoryTable;
