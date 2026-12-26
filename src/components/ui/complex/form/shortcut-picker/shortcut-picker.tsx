import type { ReactNode } from "react";
import { ArrowLeftRight, CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ShortcutChoice {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface ShortcutSlotsProps {
  /** 読み上げ用の名前 */
  label: string;
  slots: ShortcutChoice[];
  selected: number;
  onSelect: (index: number) => void;
}

/** どの枠の中身を替えるかを選ぶ並び */
export function ShortcutSlots({
  label,
  slots,
  selected,
  onSelect,
}: ShortcutSlotsProps) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-3 gap-2"
    >
      {slots.map((slot, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={selected === i}
          onClick={() => onSelect(i)}
          className={cn(
            "flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl py-3 text-xs font-bold ring-inset outline-none focus-visible:ring-2 focus-visible:ring-bpim-primary [&_svg]:h-5 [&_svg]:w-5",
            selected === i
              ? "bg-bpim-primary/15 text-bpim-text ring-2 ring-bpim-primary"
              : "bg-bpim-surface-2 text-bpim-muted hover:text-bpim-text",
          )}
        >
          {slot.icon}
          <span className="whitespace-nowrap">{slot.label}</span>
        </button>
      ))}
    </div>
  );
}

export interface ShortcutPickerProps {
  groups: { label: string; items: ShortcutChoice[] }[];
  /** 3 枠の中身（id） */
  slots: string[];
  /** 替えている枠 */
  selected: number;
  onChoose: (id: string) => void;
  /** 読み上げ用。今の枠の中身・ほかの枠と入れ替わる項目の印 */
  selectedLabel: string;
  swapLabel: string;
}

/** 枠に入れる項目の一覧。ほかの枠にある項目には、入れ替わる印を付ける */
export default function ShortcutPicker({
  groups,
  slots,
  selected,
  onChoose,
  selectedLabel,
  swapLabel,
}: ShortcutPickerProps) {
  return groups.map((group) => (
    <section key={group.label} className="flex flex-col gap-1.5">
      <h3 className="text-xs font-bold text-bpim-muted">{group.label}</h3>
      <div className="grid grid-cols-2 gap-1.5">
        {group.items.map((item) => {
          const at = slots.indexOf(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={at === selected}
              onClick={() => onChoose(item.id)}
              className={cn(
                "flex h-11 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-sm font-bold text-bpim-text outline-none hover:bg-bpim-overlay focus-visible:ring-2 focus-visible:ring-bpim-primary disabled:cursor-default [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0 [&>svg]:text-bpim-muted",
                at >= 0 && "bg-bpim-surface-2",
              )}
            >
              {item.icon}
              <span className="flex-1 truncate">{item.label}</span>
              {at === selected ? (
                <CheckIcon
                  className="text-bpim-primary!"
                  aria-label={selectedLabel}
                />
              ) : (
                at >= 0 && <ArrowLeftRight aria-label={swapLabel} />
              )}
            </button>
          );
        })}
      </div>
    </section>
  ));
}
