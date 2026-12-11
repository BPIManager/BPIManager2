import { cn } from "@/lib/utils";
import type { TendencyRank, TendencyVerdict } from "@/types/stats/elementTendency";
import { formatGap } from "@/utils/stats/elementTendency";

const VERDICTS: Partial<Record<TendencyVerdict, { label: string; className: string }>> = {
  strong: { label: "得意", className: "bg-bpim-info/20 text-bpim-info" },
  weak: { label: "苦手", className: "bg-bpim-warning/20 text-bpim-warning" },
};

/** 得意・苦手のラベル。どちらでもなければ何も出さない */
export function VerdictBadge({ verdict }: { verdict: TendencyVerdict | null }) {
  const v = verdict && VERDICTS[verdict];
  return v ? <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-xs font-bold", v.className)}>{v.label}</span> : null;
}

/** 実力との差の棒（中央が 0、右がプラス）。色は得意・苦手と判定したときだけ付ける */
export function GapBar({ gap, verdict, max }: { gap: number | null; verdict: TendencyVerdict | null; max: number }) {
  const width = gap === null ? 0 : Math.min(Math.abs(gap) / max, 1) * 50;
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-2 flex-1 rounded-full bg-bpim-overlay">
        <div
          className={cn(
            "absolute inset-y-0",
            (gap ?? 0) >= 0 ? "left-1/2 rounded-r-sm" : "right-1/2 rounded-l-sm",
            verdict === "strong" ? "bg-bpim-info" : verdict === "weak" ? "bg-bpim-warning" : "bg-bpim-muted",
          )}
          style={{ width: `${width}%` }}
        />
        <div className="absolute -inset-y-1 left-1/2 w-px bg-bpim-muted" />
      </div>
      <span className="w-14 shrink-0 text-right text-xs text-bpim-text">{gap === null ? "" : `${formatGap(gap)}点`}</span>
    </div>
  );
}

/** 全ユーザーの中での順位 */
export function RankText({ rank, total }: TendencyRank) {
  if (rank === null) return <span className="text-bpim-muted">-</span>;
  return (
    <>
      <span className="font-bold text-bpim-text">{rank}位</span> <span className="text-xs text-bpim-muted">/ {total}人</span>
    </>
  );
}

export function StatTile({ label, children, sub }: { label: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-bpim-border bg-bpim-surface p-4">
      <p className="text-xs text-bpim-muted">{label}</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-bpim-text">{children}</div>
      {sub && <p className="text-xs text-bpim-muted">{sub}</p>}
    </div>
  );
}
