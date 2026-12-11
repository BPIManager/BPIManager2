import { ELEMENT_LABELS } from "@bpim/chart-detect";
import type { SongElements } from "@/types/songs/songElements";
import { sharePercent, topElements } from "@/utils/songs/chartElements";

/** 譜面の目立つ要素と、強い小節の割合 */
function ElementChips({ elements }: { elements: SongElements }) {
  const top = topElements(elements);
  if (top.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {top.map(({ element, share }) => (
        <span key={element} className="rounded bg-bpim-overlay px-1.5 py-0.5 text-xs text-bpim-muted">
          {ELEMENT_LABELS[element]} {sharePercent(share)}%
        </span>
      ))}
    </div>
  );
}

export default ElementChips;
