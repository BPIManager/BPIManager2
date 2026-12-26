import type { ComponentProps } from "react";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";

const CELL = "flex min-w-0 flex-col items-center gap-1.5 px-1";

function Value({ value }: { value?: number }) {
  return (
    <span
      className={cn(
        "font-num text-base leading-none font-extrabold tabular-nums md:text-lg",
        value === undefined && "opacity-50",
      )}
    >
      {value === undefined ? (
        "-"
      ) : (
        <RollingNumber value={`${value > 0 ? "+" : ""}${value.toFixed(2)}`} />
      )}
    </span>
  );
}

export interface BpiHeroDeltaProps {
  label: string;
  /** 比べる値が無いときは省く */
  value?: number;
}

/** 総合BPIの下に並べる、前との差 */
export default function BpiHeroDelta({ label, value }: BpiHeroDeltaProps) {
  return (
    <div className={CELL}>
      <span className="flex h-6 items-center text-xs font-bold whitespace-nowrap">
        {label}
      </span>
      <Value value={value} />
    </div>
  );
}

export interface BpiHeroDateDeltaProps
  extends BpiHeroDeltaProps, Omit<ComponentProps<"button">, "value"> {}

/** 押して比べる日を選べる差。Popover のトリガーに使う */
export function BpiHeroDateDelta({
  label,
  value,
  className,
  ...props
}: BpiHeroDateDeltaProps) {
  return (
    <button
      type="button"
      className={cn(CELL, "group cursor-pointer outline-none", className)}
      {...props}
    >
      <span className="flex h-6 items-center gap-1 rounded-full bg-bpim-overlay px-2 font-num text-xs font-bold whitespace-nowrap tabular-nums transition-colors group-hover:bg-bpim-text/25 group-focus-visible:ring-2 group-focus-visible:ring-bpim-text">
        <CalendarIcon className="h-3 w-3 shrink-0" aria-hidden />
        {label}
      </span>
      <Value value={value} />
    </button>
  );
}
