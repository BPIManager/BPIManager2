import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { getArenaClassColor } from "@/utils/arenaClass";
import HelpTooltip from "@/components/ui/help-tooltip";
import type { ActiveArenaData } from "@/types/arena/activeArena";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";

const COUNT_COLOR: [number, TextColor][] = [
  [0, "muted"],
  [1, "blue-400"],
  [20, "yellow-400"],
  [50, "orange-400"],
  [100, "red-400"],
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
    <Text as="div" variant="inherit" marginTop="lg">
      <Inline gap="none" align="center" justify="between" marginBottom="sm">
        <Inline gap="md" align="center">
          <Text variant="inherit" size="10px" weight="bold" color="muted">
            {t("dashboard.arenaHistory.active.title")}
          </Text>
          <HelpTooltip>
            <Stack gap="sm">
              <p>{t("dashboard.arenaHistory.active.help.algo")}</p>
              <p>{t("dashboard.arenaHistory.active.help.scope")}</p>
            </Stack>
          </HelpTooltip>
        </Inline>
        {data?.prevFetchedAt && (
          <Text opacity={60} variant="inherit" size="9px" color="muted">
            {t("dashboard.arenaHistory.active.interval")}
          </Text>
        )}
      </Inline>

      <Grid gap="xs" columns={5}>
        {A_RANKS.map((cls) => {
          const count = data?.byClass[cls] ?? 0;
          const cc = countColor(isLoading || !data ? 0 : count);
          const { text, border } = getArenaClassColor(cls);
          return (
            <Inline
              key={cls}
              radius="base"
              style={{ borderColor: border }}
              gap="xs"
              align="center"
              border="default"
              paddingX="sm"
              paddingY="micro"
            >
              <Text
                style={{ color: text }}
                variant="inherit"
                size="xs"
                weight="black"
              >
                {cls}
              </Text>
              <Text
                as="span"
                variant="inherit"
                marginStart="auto"
                size="xs"
                weight="black"
                tabular
                color={cc}
              >
                {isLoading ? "…" : count}
                <Text variant="inherit" size="9px" weight="normal">
                  {t("dashboard.arenaHistory.active.unit")}
                </Text>
              </Text>
            </Inline>
          );
        })}
      </Grid>
    </Text>
  );
}

export default ActivePlayers;
