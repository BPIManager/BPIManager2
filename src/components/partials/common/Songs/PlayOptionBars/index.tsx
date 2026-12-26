import { ThumbsUp } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import type {
  PlayOption,
  PlayOptionResult,
  PlayOptionsBySide,
  PlaySideKey,
} from "@/types/songs/playOptions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { Button } from "@/components/ui/button";
import { FILTER_OF_OPTION } from "@/types/songs/playOptions";
import { highlightedOptions } from "@/utils/songs/playOptions";
import { formatTopRatio } from "@/utils/songs/patternUtils";
import type { TranslationKey } from "@/lib/i18n/translations";

const percent = (rate: number) => Math.round(rate * 100);

type Format = (
  key: TranslationKey,
  params: Record<string, string | number>,
) => string;

/** 左から伸びる棒（良さ）と右から伸びる棒（悪さ）の長さ（%）と、右に出す値 */
function barOf(
  r: PlayOptionResult,
  tFormat: Format,
): { good: number; bad: number; label: string } {
  if ("tier" in r)
    return {
      good: 0,
      bad: 0,
      label: tFormat("songDetail.playOption.tier", { tier: r.tier }),
    };
  // 並びが決まるオプションは、5040 通りの真ん中を 0 として、良いほうか悪いほうへ伸ばす
  if ("topRatio" in r)
    return {
      good: percent(Math.max(0, 1 - 2 * r.topRatio)),
      bad: percent(Math.max(0, 2 * r.topRatio - 1)),
      label: tFormat("songDetail.playOption.top", {
        value: formatTopRatio(r.topRatio),
      }),
    };
  return {
    good: percent(r.hitRate),
    bad: percent(r.missRate),
    label: tFormat("songDetail.playOption.hit", { value: percent(r.hitRate) }),
  };
}

interface PlayOptionBarsProps {
  options: PlayOptionsBySide;
  /** 高評価を付ける（on）・取り消す。渡さなければ押せない */
  onVote?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** オプションを押したとき。渡さなければ押せない */
  onSelect?: (option: PlayOption) => void;
}

/** オプションごとの、出る並びの良さ（左から）と悪さ（右から）と高評価。推奨のオプションを目立たせる */
function PlayOptionBars({ options, onVote, onSelect }: PlayOptionBarsProps) {
  const { tFormat } = useTranslation();
  const [side] = usePlaySide();
  const { options: rows } = options[side];
  const highlighted = highlightedOptions(options[side]);
  return (
    <Flex as="ul" direction="col">
      {rows.map((r) => {
        const isBest = highlighted.includes(r.option);
        const isSelectable = !!onSelect && !!FILTER_OF_OPTION[r.option];
        const { good, bad, label } = barOf(r, tFormat);
        return (
          <Grid
            as="li"
            key={r.option}
            cols="[1fr_2.5rem]"
            align="center"
            gap={2}
            textStyle="body"
          >
            <Surface
              as="button"
              type="button"
              disabled={!isSelectable}
              onClick={() => onSelect?.(r.option)}
              cols="[4.5rem_1fr_5.5rem]"
              align="center"
              gap={2}
              padY="xs"
              textAlign="left"
              variant="ghost"
              interactive={isSelectable}
              display="grid"
            >
              <Text
                textStyle={isBest ? "strong" : undefined}
                tone={isBest ? "default" : "muted"}
              >
                {r.option}
              </Text>
              {"tier" in r ? (
                <Box as="span" />
              ) : (
                <Swatch
                  as="span"
                  paint="track"
                  position="relative"
                  h={2}
                  overflow="hidden"
                >
                  <Swatch
                    growFrom="left"
                    position="absolute"
                    insetY={0}
                    left={0}
                    style={{ width: `${good}%` }}
                    paint="primary"
                    shape="round"
                    dim={isBest ? undefined : "strong"}
                  />
                  {bad > 0 && (
                    <Swatch
                      growFrom="right"
                      paint="danger"
                      position="absolute"
                      insetY={0}
                      right={0}
                      style={{ width: `${bad}%` }}
                    />
                  )}
                </Swatch>
              )}
              <Text textAlign="right" numeric tone="default">
                {label}
              </Text>
            </Surface>
            <Box asChild tone={r.myVote ? "success" : "muted"}>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                disabled={!onVote}
                onClick={() => onVote?.(side, r.option, !r.myVote)}
                aria-pressed={r.myVote ?? false}
                aria-label={tFormat("songDetail.playOption.upvote", {
                  option: r.option,
                })}
              >
                <ThumbsUp aria-hidden />
                <Text numeric>{r.upvotes ?? 0}</Text>
              </Button>
            </Box>
          </Grid>
        );
      })}
    </Flex>
  );
}

export default PlayOptionBars;
