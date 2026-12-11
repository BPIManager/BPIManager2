import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { cn } from "@/lib/utils";

interface PracticeFilterProps {
  element: ElementId;
  levels: readonly number[];
  onElement: (e: ElementId) => void;
  onToggleLevel: (level: number) => void;
}

export function PracticeFilter({ element, levels, onElement, onToggleLevel }: PracticeFilterProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-bpim-border bg-bpim-surface p-4">
      <p className="text-xs text-bpim-muted">練習したい要素を選ぶと、その要素が強い曲を強い順に並べます</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="要素">
        {SONG_ELEMENTS.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={e === element}
            onClick={() => onElement(e)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
              e === element ? "border-bpim-primary/40 bg-bpim-primary/20 text-bpim-primary" : "border-bpim-border bg-bpim-overlay text-bpim-muted hover:border-bpim-primary/30",
            )}
          >
            {ELEMENT_LABELS[e]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4" role="group" aria-label="レベル">
        {PRACTICE_LEVELS.map((l) => (
          <div key={l} className="flex items-center gap-2">
            <Checkbox id={`practice-level-${l}`} checked={levels.includes(l)} onCheckedChange={() => onToggleLevel(l)} className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary" />
            <Label htmlFor={`practice-level-${l}`} className="cursor-pointer text-xs font-bold text-bpim-text">
              ☆{l}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
