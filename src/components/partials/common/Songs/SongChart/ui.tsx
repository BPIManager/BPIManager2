import { ELEMENT_LABELS, type ElementId, type ElementSummary } from "@bpim/chart-detect";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import { formatSection, rankElements, topPercent } from "@/utils/songs/chartElements";

/** 主な要素と、☆12 の譜面の中での位置 */
export function MainElements({ summary }: { summary: ElementSummary[] }) {
  const main = rankElements(summary).flatMap((e) => summary.filter((s) => s.element === e && s.main));
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <h3 className="text-sm font-bold text-bpim-text">主な要素</h3>
      {main.length === 0 && <p className="text-xs text-bpim-muted">とくに多い要素はありません</p>}
      {main.map((s) => (
        <p key={s.element} className="flex items-baseline gap-1.5 text-xs">
          <span className="font-bold text-bpim-text">{ELEMENT_LABELS[s.element]}</span>
          <span className="text-bpim-muted">☆12の上位{topPercent(Math.max(s.average, s.element === "jack" ? s.strength : 0))}%</span>
        </p>
      ))}
    </div>
  );
}

interface SelectedSectionsProps {
  summary: ElementSummary[];
  slots: (ElementId | null)[];
  onMeasure: (m: number) => void;
}

const MAX_SECTIONS = 6;

/** 選んだ要素の強い区間（譜面の枠の凡例を兼ねる）。押すと譜面のその小節へ移る */
export function SelectedSections({ summary, slots, onMeasure }: SelectedSectionsProps) {
  return (
    <div className="flex flex-col gap-2">
      {slots.map((e, slot) => {
        const s = e && summary.find((x) => x.element === e);
        if (!s) return null;
        return (
          <div key={e} className="flex flex-wrap items-center gap-1.5">
            <svg width="26" height="16" aria-hidden>
              <rect x="2" y="2" width="22" height="12" fill="none" strokeWidth="3" strokeDasharray={ELEMENT_SLOTS[slot]!.dash} className={ELEMENT_SLOTS[slot]!.stroke} />
            </svg>
            <span className="w-20 text-xs font-bold text-bpim-text">{ELEMENT_LABELS[e]}</span>
            {s.sections.length === 0 && <span className="text-xs text-bpim-muted">強い区間はありません</span>}
            {s.sections.slice(0, MAX_SECTIONS).map((section) => (
              <button
                key={section.from}
                type="button"
                onClick={() => onMeasure(section.from)}
                className="rounded-md bg-bpim-overlay px-2 py-1 font-mono text-xs text-bpim-text transition-colors hover:bg-bpim-primary/20 focus-visible:outline-2 focus-visible:outline-bpim-primary"
              >
                {formatSection(section)}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
