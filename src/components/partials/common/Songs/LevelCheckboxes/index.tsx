import { useId } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface LevelCheckboxesProps {
  levels: readonly number[];
  selected: readonly number[];
  onToggle: (level: number) => void;
}

/** 難易度レベルの絞り込み */
function LevelCheckboxes({ levels, selected, onToggle }: LevelCheckboxesProps) {
  const id = useId();
  return (
    <div className="flex w-fit flex-wrap items-center gap-4 rounded-lg border border-bpim-border px-3 py-2.5" role="group" aria-label="レベル">
      {levels.map((l) => (
        <div key={l} className="flex items-center gap-2">
          <Checkbox id={`${id}-${l}`} checked={selected.includes(l)} onCheckedChange={() => onToggle(l)} className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary" />
          <Label htmlFor={`${id}-${l}`} className="cursor-pointer text-xs font-bold text-bpim-text">
            ☆{l}
          </Label>
        </div>
      ))}
    </div>
  );
}

export default LevelCheckboxes;
