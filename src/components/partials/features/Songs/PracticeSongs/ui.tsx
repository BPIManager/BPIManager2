import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import LevelCheckboxes from "@/components/partials/common/Songs/LevelCheckboxes";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { cn } from "@/lib/utils";
import DashCard from "@/components/ui/complex/dash-card";

interface PracticeFilterProps {
  element: ElementId;
  levels: readonly number[];
  onElement: (e: ElementId) => void;
  onToggleLevel: (level: number) => void;
}

export function PracticeFilter({ element, levels, onElement, onToggleLevel }: PracticeFilterProps) {
  return (
    <DashCard className="flex flex-col gap-3 p-4">
      <p className="text-xs text-bpim-muted">選んだ要素が中心で、ほかの要素はあまり難しくない曲を、練習に向いている順に並べています</p>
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
      <LevelCheckboxes levels={PRACTICE_LEVELS} selected={levels} onToggle={onToggleLevel} />
    </DashCard>
  );
}
