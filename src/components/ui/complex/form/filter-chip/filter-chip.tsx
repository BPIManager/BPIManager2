import type { ComponentProps } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterChipProps extends Omit<
  ComponentProps<"button">,
  "children"
> {
  /** 主な条件（バージョン等） */
  label: string;
  /** 薄く添える残りの条件（レベル・難易度等） */
  detail?: string;
}

/** 今の絞り込みを 1 行で見せ、押すと絞り込みを開くボタン。Popover のトリガーに使う */
export default function FilterChip({
  label,
  detail,
  className,
  ...props
}: FilterChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "group flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-full bg-bpim-surface-2 px-3.5 text-sm font-bold text-bpim-text outline-none hover:bg-bpim-overlay focus-visible:ring-2 focus-visible:ring-bpim-primary",
        className,
      )}
      {...props}
    >
      <SlidersHorizontal
        className="h-4 w-4 shrink-0 text-bpim-muted"
        aria-hidden
      />
      <span className="truncate">{label}</span>
      {detail && <span className="shrink-0 text-bpim-muted">{detail}</span>}
      <ChevronDown
        className="h-4 w-4 shrink-0 text-bpim-muted transition-transform duration-200 group-aria-expanded:rotate-180 motion-reduce:transition-none"
        aria-hidden
      />
    </button>
  );
}
