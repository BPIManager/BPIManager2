import type { SongTendency } from "@/types/songs/tendency";
import { formatGap, gainOf } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex
      direction={{ base: "col", "@lg": "row" }}
      gapX={6}
      gapY={2}
      pt={1}
      pr={{ base: 2, lg: 4 }}
      pb={2.5}
      pl={4}
      fontSize="xs"
      align={{ "@lg": "center" }}
    >
      <Flex minW={0} flex={1} align="center" gap={2}>
        <Text shrink={0} color="bpim-muted">
          {label}
        </Text>
        <Box
          h={2}
          minW={0}
          flex={1}
          overflow="hidden"
          rounded="full"
          bg="bpim-muted/20"
        >
          <Box
            h="full"
            rounded="full"
            bg="bpim-primary"
            style={{ width: `${ratio * 100}%` }}
          />
        </Box>
        <Text
          w={9}
          shrink={0}
          textAlign="right"
          fontFamily="mono"
          fontWeight="bold"
          color="bpim-text"
        >
          {Math.round(ratio * 100)}%
        </Text>
      </Flex>
      {predicted && (
        <Flex
          shrink={0}
          align="baseline"
          justify="between"
          gap={4}
          w={{ "@lg": 68 }}
        >
          <Flex as="span" align="baseline" gap={1.5}>
            <Text color="bpim-muted">予想</Text>
            <Text fontFamily="mono" fontWeight="bold" color="bpim-text">
              {predicted.exScore}
            </Text>
            {predicted.bpi !== null && (
              <Text fontFamily="mono" color="bpim-muted">
                BPI {predicted.bpi.toFixed(2)}
              </Text>
            )}
          </Flex>
          <Flex as="span" align="baseline" gap={1.5}>
            <Text color="bpim-muted">伸びしろ</Text>
            <Text
              minW={9}
              textAlign="right"
              fontFamily="mono"
              fontWeight="bold"
              color={gain !== null && gain > 0 ? "bpim-primary" : "bpim-muted"}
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
