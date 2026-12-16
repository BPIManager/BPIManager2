import type { SongTendency } from "@/types/songs/tendency";
import { formatGap, gainOf } from "@/utils/stats/elementTendency";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

/** 楽曲一覧の行の下に出す、要素の強さの棒と予想スコア */
function SongTendencyBar({
  tendency,
  exScore,
  withPredicted = true,
}: {
  tendency: SongTendency;
  exScore: number | null;
  /** false にすると予想スコアと伸びしろを出さない */
  withPredicted?: boolean;
}) {
  const { label, ratio, predicted } = tendency;
  const gain = gainOf(exScore, predicted);
  return (
    <Flex
      direction={{ base: "col", "@lg": "row" }}
      gapX={6}
      gapY={2}
      padT="xs"
      padR={{ base: "sm", lg: "lg" }}
      padB="sm"
      padL="lg"
      textStyle="body"
      align={{ "@lg": "center" }}
    >
      <Flex minW={0} flex={1} align="center" gap={2}>
        <Text shrink={0} tone="muted">
          {label}
        </Text>
        <Swatch paint="track" h={2} minW={0} flex={1} overflow="hidden">
          <Swatch
            paint="primary"
            h="full"
            style={{ width: `${ratio * 100}%` }}
          />
        </Swatch>
        <Text
          w={9}
          shrink={0}
          textAlign="right"
          textStyle="strong"
          numeric
          tone="default"
        >
          {Math.round(ratio * 100)}%
        </Text>
      </Flex>
      {withPredicted && predicted && (
        <Flex
          shrink={0}
          align="baseline"
          justify="between"
          gap={4}
          w={{ "@lg": 68 }}
        >
          <Flex as="span" align="baseline" gap={1.5}>
            <Text tone="muted">予想</Text>
            <Text textStyle="strong" numeric tone="default">
              {predicted.exScore}
            </Text>
            {predicted.bpi !== null && (
              <Text numeric tone="muted">
                BPI {predicted.bpi.toFixed(2)}
              </Text>
            )}
          </Flex>
          <Flex as="span" align="baseline" gap={1.5}>
            <Text tone="muted">伸びしろ</Text>
            <Text
              minW={9}
              textAlign="right"
              textStyle="strong"
              numeric
              tone={gain !== null && gain > 0 ? "primary" : "muted"}
            >
              {gain === null ? "-" : formatGap(gain)}
            </Text>
          </Flex>
        </Flex>
      )}
    </Flex>
  );
}

export default SongTendencyBar;
