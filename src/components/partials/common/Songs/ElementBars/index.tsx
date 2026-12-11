import type { ReactNode } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { cn } from "@/lib/utils";
import type { SongElement } from "@/types/songs/songElements";
import { sharePercent, topPercent } from "@/utils/songs/chartElements";

interface ElementBarsProps {
  elements: SongElement[];
  /** songs の songId（譜面タブへのリンク用） */
  songId: number;
  /** 要素を押したとき。渡さなければ楽曲ページの譜面タブへ移る */
  onOpen?: (element: SongElement) => void;
}

const ROW = "grid w-full grid-cols-[4.5rem_1fr_2.5rem_5rem] items-center gap-2 rounded-md py-1 text-left text-xs transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary";

/** 要素ごとの、強い小節の割合と、☆12 の中での強さの順位。割合の大きい順 */
function ElementBars({ elements, songId, onOpen }: ElementBarsProps) {
  const present = elements.filter((e) => sharePercent(e.share) > 0);
  if (present.length === 0) return <p className="text-xs text-bpim-muted">目立つ傾向はありません</p>;

  const wrap = (e: SongElement, children: ReactNode) =>
    onOpen ? (
      <button type="button" onClick={() => onOpen(e)} className={ROW}>
        {children}
      </button>
    ) : (
      <Link href={{ pathname: `/songs/${songId}/chart`, query: { element: e.element, ...(e.sections[0] && { measure: e.sections[0].from }) } }} scroll={false} className={ROW}>
        {children}
      </Link>
    );

  return (
    <ul className="flex flex-col">
      {present.map((e) => (
        <li key={e.element}>
          {wrap(
            e,
            <>
              <span className={cn(e.isMain ? "font-bold text-bpim-text" : "text-bpim-muted")}>{ELEMENT_LABELS[e.element]}</span>
              <span className="h-2 overflow-hidden rounded-full bg-bpim-overlay">
                <span className={cn("block h-full rounded-full", e.isMain ? "bg-bpim-primary" : "bg-bpim-primary/40")} style={{ width: `${sharePercent(e.share)}%` }} />
              </span>
              <span className="text-right font-mono text-bpim-text">{sharePercent(e.share)}%</span>
              <span className="text-right text-bpim-muted">上位{topPercent(e.strength)}%</span>
            </>,
          )}
        </li>
      ))}
    </ul>
  );
}

export default ElementBars;
