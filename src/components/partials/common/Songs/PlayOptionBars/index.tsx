import { useState } from "react";
import { ThumbsUp } from "lucide-react";
import SRandomTable from "@/components/partials/common/Songs/SRandomTable";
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
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { Button } from "@/components/ui/button";
import { FILTER_OF_OPTION } from "@/types/songs/playOptions";
import { formatTopRatio } from "@/utils/songs/patternUtils";
import type { TranslationKey } from "@/lib/i18n/translations";

const percent = (rate: number) => Math.round(rate * 100);

type Format = (key: TranslationKey, params: Record<string, string | number>) => string;

/** 左から伸びる棒（良さ）と右から伸びる棒（悪さ）の長さ（%）と、右に出す値 */
function barOf(r: PlayOptionResult, tFormat: Format): { good: number; bad: number; label: string } {
  if ("tier" in r) return { good: 0, bad: 0, label: tFormat("songDetail.playOption.tier", { tier: r.tier }) };
  // 並びが決まるオプションは、5040 通りの真ん中を 0 として、良いほうか悪いほうへ伸ばす
  if ("topRatio" in r)
    return {
      good: percent(Math.max(0, 1 - 2 * r.topRatio)),
      bad: percent(Math.max(0, 2 * r.topRatio - 1)),
      label: tFormat("songDetail.playOption.top", { value: formatTopRatio(r.topRatio) }),
    };
  return {
    good: percent(r.hitRate),
    bad: percent(r.missRate),
    label: tFormat("songDetail.playOption.hit", { value: percent(r.hitRate) }),
  };
}

interface PlayOptionBarsProps {
  options: PlayOptionsBySide;
  /** 見ている譜面。S-RANDOM 難易度表の中で目立たせる */
  song?: { title: string; difficulty: string };
  /** 高評価を付ける（on）・取り消す。渡さなければ押せない */
  onVote?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** S-RANDOM 以外のオプションを押したとき。渡さなければ押せない */
  onSelect?: (option: PlayOption) => void;
}

/**
 * オプションごとの、出る並びの良さ（左から）と悪さ（右から）と高評価。
 * S-RANDOM と、それを除いて一番上のオプションを目立たせる。S-RANDOM を押すと難易度表を開く
 */
function PlayOptionBars({ options, song, onVote, onSelect }: PlayOptionBarsProps) {
  const { t, tFormat } = useTranslation();
  const [isTableOpen, setIsTableOpen] = useState(false);
  const [side] = usePlaySide();
  const { options: rows } = options[side];
  const best = rows.find((r) => r.option !== "S-RANDOM")?.option;
  return (
    <>
      <Flex as="ul" direction="col">
        {rows.map((r) => {
          const isBest = r.option === best || r.option === "S-RANDOM";
          const isSRandom = r.option === "S-RANDOM";
          const isSelectable = isSRandom || (!!onSelect && !!FILTER_OF_OPTION[r.option]);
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
                onClick={() => (isSRandom ? setIsTableOpen(true) : onSelect?.(r.option))}
                title={isSRandom ? t("sRandomTable.open") : undefined}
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
                      position="absolute"
                      insetY={0}
                      left={0}
                      style={{ width: `${good}%` }}
                      paint="primary"
                      shape="round"
                      dim={isBest ? undefined : "strong"}
                    />
                    {bad > 0 && (
                      <Surface
                        as="span"
                        variant="danger"
                        shape="pill"
                        position="absolute"
                        insetY={0}
                        right={0}
                        style={{ width: `${bad}%` }}
                      />
                    )}
                  </Swatch>
                )}
                {isSRandom ? (
                  <TextLink as="span" variant="inline" justify="end">
                    {label}
                  </TextLink>
                ) : (
                  <Text textAlign="right" numeric tone="default">
                    {label}
                  </Text>
                )}
              </Surface>
              <Box asChild tone={r.myVote ? "success" : "muted"}>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={!onVote}
                  onClick={() => onVote?.(side, r.option, !r.myVote)}
                  aria-pressed={r.myVote ?? false}
                  aria-label={tFormat("songDetail.playOption.upvote", { option: r.option })}
                >
                  <ThumbsUp aria-hidden />
                  <Text numeric>{r.upvotes ?? 0}</Text>
                </Button>
              </Box>
            </Grid>
          );
        })}
      </Flex>
      <SRandomTable open={isTableOpen} onOpenChange={setIsTableOpen} current={song} />
    </>
  );
}

export default PlayOptionBars;
