import { ThumbsUp } from "lucide-react";
import { usePlaySide } from "@/hooks/songs/usePlaySide";
import { cn } from "@/lib/utils";
import { FILTER_OF_OPTION, type PlayOption, type PlayOptionsBySide, type PlaySideKey } from "@/types/songs/playOptions";

const percent = (rate: number | null) => (rate === null ? null : Math.round(rate * 100));

interface PlayOptionBarsProps {
  options: PlayOptionsBySide;
  /** 高評価を付ける（on）・取り消す。渡さなければ押せない */
  onVote?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** オプションを押したとき。鍵盤の並びで絞れるオプション（S-RANDOM 以外）だけ押せる */
  onSelect?: (option: PlayOption) => void;
}

/** オプションごとの当たり確率（左から）とハズレ確率（右から）と高評価。おすすめのオプションを太字にする */
function PlayOptionBars({ options, onVote, onSelect }: PlayOptionBarsProps) {
  const [side] = usePlaySide();
  const { options: rows, recommended } = options[side];
  return (
    <ul className="flex flex-col">
      {rows.map((r) => {
        const isBest = recommended.includes(r.option);
        const hit = percent(r.hitRate);
        const miss = percent(r.missRate);
        const selectable = !!onSelect && !!FILTER_OF_OPTION[r.option];
        return (
          <li key={r.option} className="grid grid-cols-[1fr_2.5rem] items-center gap-2 text-xs">
            <button
              type="button"
              disabled={!selectable}
              onClick={() => onSelect?.(r.option)}
              className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2 rounded-md py-1 text-left transition-colors enabled:hover:bg-bpim-surface-2 focus-visible:outline-2 focus-visible:outline-bpim-primary disabled:cursor-default"
            >
              <span className={cn(isBest ? "font-bold text-bpim-text" : "text-bpim-muted")}>{r.option}</span>
              <span className="relative h-2 overflow-hidden rounded-full bg-bpim-overlay">
                {hit !== null && (
                  <span className={cn("absolute inset-y-0 left-0 rounded-full", isBest ? "bg-bpim-primary" : "bg-bpim-primary/40")} style={{ width: `${hit}%` }} />
                )}
                {miss !== null && <span className="absolute inset-y-0 right-0 rounded-full bg-bpim-danger/40" style={{ width: `${miss}%` }} />}
              </span>
              <span className="text-right font-mono text-bpim-text">{hit === null ? "-" : `当たり ${hit}%`}</span>
            </button>
            <button
              type="button"
              disabled={!onVote}
              onClick={() => onVote?.(side, r.option, !r.myVote)}
              aria-pressed={r.myVote ?? false}
              aria-label={`${r.option}を高評価`}
              className={cn(
                "flex items-center justify-end gap-0.5 rounded px-1 py-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                r.myVote ? "text-bpim-success" : "text-bpim-muted hover:text-bpim-text",
              )}
            >
              <ThumbsUp className="h-3 w-3" />
              <span className="tabular-nums">{r.upvotes ?? 0}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default PlayOptionBars;
