import { ThumbsUp } from "lucide-react";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import type {
  PlayOption,
  PlayOptionsBySide,
  PlaySideKey,
} from "@/types/songs/playOptions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

const percent = (rate: number) => Math.round(rate * 100);

interface PlayOptionBarsProps {
  options: PlayOptionsBySide;
  /** 高評価を付ける（on）・取り消す。渡さなければ押せない */
  onVote?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** オプションを押したとき。渡さなければ押せない */
  onSelect?: (option: PlayOption) => void;
}

/** オプションごとの当たり確率（左から）とハズレ確率（右から）と高評価。一番上（いちばん当たりやすい）のオプションを目立たせる */
function PlayOptionBars({ options, onVote, onSelect }: PlayOptionBarsProps) {
  const [side] = usePlaySide();
  const { options: rows } = options[side];
  return (
    <Flex as="ul" direction="col">
      {rows.map((r, i) => {
        const isBest = i === 0;
        const hit = percent(r.hitRate);
        const miss = percent(r.missRate);
        return (
          <Grid
            as="li"
            key={r.option}
            cols="[1fr_2.5rem]"
            align="center"
            gap={2}
            textStyle="body"
          >
            <Grid
              as="button"
              type="button"
              disabled={!onSelect}
              onClick={() => onSelect?.(r.option)}
              cols="[4.5rem_1fr_5.5rem]"
              align="center"
              gap={2}
              rounded="md"
              py={1}
              textAlign="left"
              transition="colors"
              _enabledHover={{ bg: "bpim-surface-2" }}
              _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
              _disabled={{ cursor: "default" }}
            >
              <Text
                textStyle={isBest ? "strong" : undefined}
                tone={isBest ? "default" : "muted"}
              >
                {r.option}
              </Text>
              <Swatch
                as="span"
                paint="track"
                position="relative"
                h={2}
                overflow="hidden"
              >
                <Text
                  position="absolute"
                  insetY={0}
                  left={0}
                  rounded="full"
                  bg={isBest ? "bpim-primary" : "bpim-primary/40"}
                  style={{ width: `${hit}%` }}
                />
                <Surface
                  as="span"
                  variant="danger"
                  shape="pill"
                  position="absolute"
                  insetY={0}
                  right={0}
                  style={{ width: `${miss}%` }}
                />
              </Swatch>
              <Text textAlign="right" numeric tone="default">
                当たり {hit}%
              </Text>
            </Grid>
            <Flex
              as="button"
              type="button"
              disabled={!onVote}
              onClick={() => onVote?.(side, r.option, !r.myVote)}
              aria-pressed={r.myVote ?? false}
              aria-label={`${r.option}を高評価`}
              align="center"
              justify="end"
              gap={0.5}
              rounded
              px={1}
              py={0.5}
              transition="colors"
              tone={r.myVote ? "success" : "muted"}
              _disabled={{ cursor: "not-allowed", opacity: 40 }}
              _hover={{ color: r.myVote ? undefined : "bpim-text" }}
            >
              <Box as={ThumbsUp} h={3} w={3} />
              <Text numeric>{r.upvotes ?? 0}</Text>
            </Flex>
          </Grid>
        );
      })}
    </Flex>
  );
}

export default PlayOptionBars;
