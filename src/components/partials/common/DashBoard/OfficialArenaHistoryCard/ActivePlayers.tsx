import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getArenaClassColor } from "@/utils/arenaClass";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import type { ActiveArenaData } from "@/types/arena/activeArena";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const COUNT_COLOR: [number, string][] = [
  [0, "text-bpim-muted"],
  [1, "text-blue-400"],
  [20, "text-yellow-400"],
  [50, "text-orange-400"],
  [100, "text-red-400"],
];

function countColor(n: number) {
  let color = COUNT_COLOR[0][1];
  for (const [t, c] of COUNT_COLOR) if (n >= t) color = c;
  return color;
}

interface ActivePlayersProps {
  data: ActiveArenaData | undefined;
  isLoading: boolean;
}

function ActivePlayers({ data, isLoading }: ActivePlayersProps) {
  const { t } = useTranslation();

  return (
    <Box mt={3}>
      <Flex mb={1.5} align="center" justify="between">
        <Flex align="center" gap={2}>
          <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
            {t("dashboard.arenaHistory.active.title")}
          </Text>
          <HelpTooltip>
            <Flex direction="col" gap={1.5}>
              <p>{t("dashboard.arenaHistory.active.help.algo")}</p>
              <p>{t("dashboard.arenaHistory.active.help.scope")}</p>
            </Flex>
          </HelpTooltip>
        </Flex>
        {data?.prevFetchedAt && (
          <Text fontSize="2xs" color="bpim-muted" opacity={60}>
            {t("dashboard.arenaHistory.active.interval")}
          </Text>
        )}
      </Flex>

      <Grid cols={5} gap={1}>
        {A_RANKS.map((cls) => {
          const count = data?.byClass[cls] ?? 0;
          const cc = countColor(isLoading || !data ? 0 : count);
          const { text, border } = getArenaClassColor(cls);
          return (
            <Flex
              key={cls}
              align="center"
              gap={1}
              rounded
              border
              px={1.5}
              py={0.5}
              style={{ borderColor: border }}
            >
              <Text fontSize="xs" fontWeight="black" style={{ color: text }}>
                {cls}
              </Text>
              <Text
                ml="auto"
                fontSize="xs"
                fontWeight="black"
                tabularNums
                className={cc}
              >
                {isLoading ? "…" : count}
                <Text fontSize="2xs" fontWeight="normal">
                  {t("dashboard.arenaHistory.active.unit")}
                </Text>
              </Text>
            </Flex>
          );
        })}
      </Grid>
    </Box>
  );
}

export default ActivePlayers;
