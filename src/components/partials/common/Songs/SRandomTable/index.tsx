import { S_RANDOM_SONGS, S_RANDOM_TIERS } from "@/constants/iidx/sRandomSongs";
import { useTranslation } from "@/hooks/common/useTranslation";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

interface SRandomTableProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 見ている譜面。表の中で目立たせる */
  current?: { title: string; difficulty: string };
}

/** S-RANDOM 難易度表。段階ごとに譜面を並べ、推奨オプションに出さないものは薄い字にする */
function SRandomTable({ open, onOpenChange, current }: SRandomTableProps) {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("sRandomTable.title")}
      actions={
        <HelpTooltip align="right">
          <p>{t("sRandomTable.help")}</p>
        </HelpTooltip>
      }
      size="xl"
      stacked
    >
      <Flex direction="col">
        {S_RANDOM_TIERS.map((tier) => (
          <Surface key={tier} asChild variant="divided" shape="square">
            <Grid as="section" cols="[2rem_1fr]" gap={2} padY="md">
              <Text as="h3" textStyle="title" tone="primary">
                {tier}
              </Text>
              <Flex as="ul" wrap="wrap" gapX={4} gapY={2} align="baseline">
                {S_RANDOM_SONGS[tier].map((s) => {
                  const isCurrent =
                    s.title === current?.title &&
                    s.difficulty === current.difficulty;
                  return (
                    <Text
                      as="li"
                      key={`${s.title}${s.difficulty}`}
                      aria-current={isCurrent || undefined}
                      textStyle={isCurrent ? "bodyStrong" : "body"}
                      tone={
                        isCurrent
                          ? "primary"
                          : s.recommended
                            ? "default"
                            : "subtle"
                      }
                    >
                      {s.title}
                      {` [${s.difficulty.charAt(0)}]`}
                    </Text>
                  );
                })}
              </Flex>
            </Grid>
          </Surface>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}

export default SRandomTable;
