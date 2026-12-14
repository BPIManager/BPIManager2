import { ThumbsUp } from "lucide-react";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { cn } from "@/lib/utils";
import type {
  PlayOption,
  PlayOptionsBySide,
  PlaySideKey,
} from "@/types/songs/playOptions";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import { Grid } from "@/components/ui/complex/layout/layout";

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
    <ul className="flex flex-col">
      {rows.map((r, i) => {
        const isBest = i === 0;
        const hit = percent(r.hitRate);
        const miss = percent(r.missRate);
        return (
          <Grid asChild align="center" gap="md">
            <li key={r.option} className="grid-cols-[1fr_2.5rem] text-xs">
              <Button
                variant="unstyled"
                type="button"
                disabled={!onSelect}
                onClick={() => onSelect?.(r.option)}
                templateColumns="option-picker-row"
                disabledCursor="default"
                display="grid"
                transition="colors"
                align="center"
                gap="md"
                paddingY="xs"
                textAlign="left"
                enabledHoverBackground="raised"
                focusOutline="primary"
              >
                <Text
                  as="span"
                  variant="inherit"
                  weight={isBest ? "bold" : undefined}
                  color={isBest ? "text" : "muted"}
                >
                  {r.option}
                </Text>
                <Text
                  variant="inherit"
                  as="span"
                  className="relative h-2 overflow-hidden rounded-full bg-bpim-overlay"
                >
                  <Text
                    variant="inherit"
                    as="span"
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full",
                      isBest ? "bg-bpim-primary" : "bg-bpim-primary/40",
                    )}
                    style={{ width: `${hit}%` }}
                  />
                  <Text
                    variant="inherit"
                    as="span"
                    className="absolute inset-y-0 right-0 rounded-full bg-bpim-danger/40"
                    style={{ width: `${miss}%` }}
                  />
                </Text>
                <Text
                  variant="inherit"
                  color="text"
                  align="right"
                  family="mono"
                >
                  当たり {hit}%
                </Text>
              </Button>
              <Button
                variant="unstyled"
                type="button"
                disabled={!onVote}
                onClick={() => onVote?.(side, r.option, !r.myVote)}
                aria-pressed={r.myVote ?? false}
                aria-label={`${r.option}を高評価`}
                className={cn(
                  "disabled:cursor-not-allowed",
                  r.myVote ? "" : "",
                )}
                display={"flex"}
                align={"center"}
                justify={"end"}
                gap={"micro"}
                radius={"base"}
                paddingX={"xs"}
                paddingY={"micro"}
                transition={"colors"}
                disabledOpacity={40}
                foreground={
                  !r.myVote ? "muted" : r.myVote ? "success" : undefined
                }
                hoverForeground={!r.myVote ? "text" : undefined}
              >
                <ThumbsUp className="h-3 w-3" />
                <Text as="span" variant="inherit" tabular>
                  {r.upvotes ?? 0}
                </Text>
              </Button>
            </li>
          </Grid>
        );
      })}
    </ul>
  );
}

export default PlayOptionBars;
