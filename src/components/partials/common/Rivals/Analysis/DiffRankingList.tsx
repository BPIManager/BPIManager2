import { RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RivalDiffPoint } from "@/hooks/social/useRivalAnalysis";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const DiffRankingList = ({
  title,
  items,
  isWin,
}: {
  title: string;
  items: RivalDiffPoint[];
  isWin: boolean;
}) => {
  const { t } = useTranslation();
  const maxDiff = Math.max(...items.map((i) => i.diff), 1);
  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg p-5 shadow-sm">
      <Text
        variant="inherit"
        as="h3"
        size="10px"
        weight="black"
        color="muted"
        tracking="widest"
        transform="uppercase"
        marginBottom="xl"
      >
        {title}
      </Text>
      {items.length === 0 ? (
        <Text as="p" variant="supporting" align="center">
          {t("rivals.analysis.noSongs")}
        </Text>
      ) : (
        <Stack gap="sm">
          {items.map((item, i) => {
            const pct = Math.min(100, (item.diff / maxDiff) * 100);
            const color = isWin ? "#4ade80" : "#ef4444";
            return (
              <Inline key={i} gap="md" align="center">
                <Text
                  width="4"
                  variant="inherit"
                  size="10px"
                  weight="bold"
                  color="muted"
                  align="right"
                  noShrink
                >
                  {i + 1}
                </Text>
                <Stack gap="micro" minWidth="0" grow>
                  <Inline gap="md" align="center" justify="between">
                    <Stack gap="none" minWidth="0">
                      <Text
                        variant="inherit"
                        size="11px"
                        weight="bold"
                        color="text"
                        truncate
                      >
                        {item.title}
                      </Text>
                      <Text variant="inherit" size="9px" color="muted">
                        {item.difficulty}
                        {item.radarCategory && (
                          <Text
                            style={{ color: RADAR_COLORS[item.radarCategory] }}
                            as="span"
                            variant="inherit"
                            marginStart="xs"
                          >
                            {item.radarCategory}
                          </Text>
                        )}
                      </Text>
                    </Stack>
                    <Stack
                      textSize="10px"
                      textFamily="mono"
                      gap="none"
                      align="end"
                      noShrink
                    >
                      <Text style={{ color }} variant="inherit" weight="black">
                        {isWin ? "+" : "-"}
                        {item.diff.toFixed(1)}
                      </Text>
                      <Text variant="inherit" color="muted">
                        {item.myBpi.toFixed(1)} / {item.rivalBpi.toFixed(1)}
                      </Text>
                    </Stack>
                  </Inline>
                  <Inline
                    height="1.5"
                    overflow="hidden"
                    gap="none"
                    align="stretch"
                    fullWidth
                    radius="full"
                    surface="raised"
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: color,
                        opacity: 0.8,
                      }}
                    />
                  </Inline>
                </Stack>
              </Inline>
            );
          })}
        </Stack>
      )}
    </div>
  );
};

export default DiffRankingList;
