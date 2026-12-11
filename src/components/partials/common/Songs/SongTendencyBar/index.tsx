import { cn } from "@/lib/utils";
import type { SongTendency } from "@/types/songs/tendency";
import { sharePercent } from "@/utils/songs/chartElements";
import { formatGap, gainOf } from "@/utils/stats/elementTendency";

/** 楽曲一覧の行の下に出す、要素の強さの棒と予想スコア */
function SongTendencyBar({ tendency, exScore }: { tendency: SongTendency; exScore: number | null }) {
  const { label, share, ratio, predicted } = tendency;
  const gain = gainOf(exScore, predicted);
  return (
    <div className="flex flex-col gap-x-6 gap-y-2 pt-1 pr-2 pb-2.5 pl-4 text-xs @lg:flex-row @lg:items-center lg:pr-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="shrink-0 text-bpim-muted">{label}</span>
        <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-bpim-muted/20">
          <div className="h-full rounded-full bg-bpim-primary" style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="w-9 shrink-0 text-right font-mono font-bold text-bpim-text">{sharePercent(share)}%</span>
      </div>
      {predicted && (
        <div className="flex shrink-0 items-baseline justify-between gap-4 @lg:w-68">
          <span className="flex items-baseline gap-1.5">
            <span className="text-bpim-muted">予想</span>
            <span className="font-mono font-bold text-bpim-text">{predicted.exScore}</span>
            {predicted.bpi !== null && <span className="font-mono text-bpim-muted">BPI {predicted.bpi.toFixed(2)}</span>}
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="text-bpim-muted">伸びしろ</span>
            <span className={cn("min-w-9 text-right font-mono font-bold", gain !== null && gain > 0 ? "text-bpim-primary" : "text-bpim-muted")}>{gain === null ? "-" : formatGap(gain)}</span>
          </span>
        </div>
      )}
    </div>
  );
}

export default SongTendencyBar;
