import { memo, useCallback, useState, type MouseEvent } from "react";
import { CHART_ELEMENTS, ELEMENT_LABELS, STRONG, type ElementId } from "@bpim/chart-detect";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import type { ChartElements } from "@/services/swr/songs/chart";
import { topPercent } from "@/utils/songs/chartElements";
import { cn } from "@/lib/utils";

interface ElementGraphProps {
  elements: ChartElements;
  slots: (ElementId | null)[];
  onToggle: (e: ElementId) => void;
  onMeasure: (m: number) => void;
}

/** 要素ごとの強弱の推移。横は小節、縦は ☆12 の全小節の中での順位 */
function ElementGraph({ elements: { analysis, ranks }, slots, onToggle, onMeasure }: ElementGraphProps) {
  const [hover, setHover] = useState<{ element: ElementId; at: number } | null>(null);
  const onHover = useCallback((element: ElementId, at: number) => setHover((h) => (h?.element === element && h.at === at ? h : { element, at })), []);
  const onPick = useCallback((at: number) => onMeasure(analysis.measures[at]!), [analysis, onMeasure]);
  const rank = hover ? ranks[hover.element][hover.at]! : 0;

  return (
    <div className="flex flex-col gap-2" onMouseLeave={() => setHover(null)}>
      <p className="text-xs text-bpim-muted">
        {hover
          ? `${analysis.measures[hover.at]}小節 ${ELEMENT_LABELS[hover.element]} ${rank > 0 ? `☆12の全小節の上位${topPercent(rank)}%` : "なし"}`
          : "要素名を押すと譜面に枠が出ます（3つまで）。グラフを押すとその小節へ移ります。点線より上が強い小節です。"}
      </p>
      <div className="border-t border-bpim-border">
        {CHART_ELEMENTS.map((e) => (
          <Row key={e} element={e} ranks={ranks[e]} slot={slots.indexOf(e)} onToggle={onToggle} onHover={onHover} onPick={onPick} />
        ))}
      </div>
    </div>
  );
}

interface RowProps {
  element: ElementId;
  ranks: number[];
  /** 選んでいないときは -1 */
  slot: number;
  onToggle: (e: ElementId) => void;
  onHover: (e: ElementId, at: number) => void;
  onPick: (at: number) => void;
}

const Row = memo(function Row({ element, ranks, slot, onToggle, onHover, onPick }: RowProps) {
  const n = ranks.length;
  const strong = ranks.filter((r) => r >= STRONG).length;
  const color = slot >= 0 ? ELEMENT_SLOTS[slot]! : null;
  const at = (ev: MouseEvent<SVGSVGElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    return Math.min(n - 1, Math.max(0, Math.floor(((ev.clientX - box.left) / box.width) * n)));
  };
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-2 border-b border-bpim-border">
      <button
        type="button"
        aria-pressed={slot >= 0}
        onClick={() => onToggle(element)}
        className={cn("flex h-9 items-center gap-2 rounded-md px-1 text-left text-xs text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary", slot >= 0 && "font-bold")}
      >
        <span className={cn("h-3 w-3 shrink-0 rounded-xs border", color?.bg ?? "border-bpim-muted")} aria-hidden />
        {ELEMENT_LABELS[element]}
      </button>
      <svg viewBox={`0 0 ${n} 100`} preserveAspectRatio="none" className="h-9 w-full cursor-pointer" aria-hidden onMouseMove={(ev) => onHover(element, at(ev))} onClick={(ev) => onPick(at(ev))}>
        {ranks.map((r, i) => r > 0 && <rect key={i} x={i + 0.06} y={100 - r * 0.95} width={0.88} height={r * 0.95} className={r >= STRONG ? (color?.fill ?? "fill-bpim-muted") : "fill-bpim-muted/35"} />)}
        <line x1={0} x2={n} y1={100 - STRONG * 0.95} y2={100 - STRONG * 0.95} vectorEffect="non-scaling-stroke" strokeDasharray="3 3" className="stroke-bpim-muted/60" />
      </svg>
      <span className="text-right text-xs text-bpim-muted">{strong > 0 ? `${strong}小節` : ""}</span>
    </div>
  );
});

export default ElementGraph;
