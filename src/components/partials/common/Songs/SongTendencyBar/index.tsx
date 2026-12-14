import type { SongTendency } from "@/types/songs/tendency";
import { formatGap, gainOf } from "@/utils/stats/elementTendency";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

/** 楽曲一覧の行の下に出す、要素の強さの棒と予想スコア */
function SongTendencyBar({
  tendency,
  exScore,
}: {
  tendency: SongTendency;
  exScore: number | null;
}) {
  const { label, ratio, predicted } = tendency;
  const gain = gainOf(exScore, predicted);
  return (
    <Stack
      paddingTop="xs"
      paddingRight="md"
      paddingBottom="comfortable"
      paddingLeft="xl"
      lgPaddingRight="xl"
      queryDirection="row"
      queryAlign="center"
      queryAt="lg"
      textSize="xs"
      gapX="3xl"
      gapY="md"
    >
      <Inline gap="md" align="center" minWidth="0" grow>
        <Text variant="inherit" color="muted" noShrink>
          {label}
        </Text>
        <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-bpim-muted/20">
          <div
            className="h-full rounded-full bg-bpim-primary"
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
        <Text
          width="9"
          variant="inherit"
          weight="bold"
          color="text"
          align="right"
          family="mono"
          noShrink
        >
          {Math.round(ratio * 100)}%
        </Text>
      </Inline>
      {predicted && (
        <Inline
          queryWidth="68"
          queryAt="lg"
          gap="xl"
          align="baseline"
          justify="between"
          noShrink
        >
          <Inline asChild gap="sm" align="baseline">
            <span>
              <Text variant="inherit" color="muted">
                予想
              </Text>
              <Text variant="inherit" weight="bold" color="text" family="mono">
                {predicted.exScore}
              </Text>
              {predicted.bpi !== null && (
                <Text variant="inherit" color="muted" family="mono">
                  BPI {predicted.bpi.toFixed(2)}
                </Text>
              )}
            </span>
          </Inline>
          <Inline asChild gap="sm" align="baseline">
            <span>
              <Text variant="inherit" color="muted">
                伸びしろ
              </Text>
              <Text
                as="span"
                variant="inherit"
                minWidth="9"
                align="right"
                family="mono"
                weight="bold"
                color={gain !== null && gain > 0 ? "primary" : "muted"}
              >
                {gain === null ? "-" : formatGap(gain)}
              </Text>
            </span>
          </Inline>
        </Inline>
      )}
    </Stack>
  );
}

export default SongTendencyBar;
