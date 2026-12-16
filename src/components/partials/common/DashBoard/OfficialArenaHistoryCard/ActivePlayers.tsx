import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getArenaClassColor } from "@/utils/arenaClass";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import type { ActiveArenaData } from "@/types/arena/activeArena";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
    <Flex direction="col" gap={1.5} mt={3}>
      <Flex align="center" justify="between">
        <Flex align="center" gap={2}>
          <Text textStyle="label" tone="muted">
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
          <Text textStyle="caption" tone="muted" opacity={60}>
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
            <Surface
              display="flex"
              variant="outline"
              padding="xs"
              key={cls}
              align="center"
              gap={1}
              style={{ borderColor: border }}
            >
              <Text textStyle="bodyStrong" style={{ color: text }}>
                {cls}
              </Text>
              <Text ml="auto" textStyle="bodyStrong" numeric className={cc}>
                {isLoading ? "…" : count}
                <Text textStyle="caption">
                  {t("dashboard.arenaHistory.active.unit")}
                </Text>
              </Text>
            </Surface>
          );
        })}
      </Grid>
    </Flex>
  );
}

export default ActivePlayers;
