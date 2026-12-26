import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LevelDotsProps {
  /** 読み上げ用のまとまりの名前 */
  label: string;
  /** 左から順の名前（例: "☆11"） */
  items: string[];
  index: number;
  onChange: (index: number) => void;
  /** 点の代わりに、しばらく見せる案内 */
  tip?: string;
}

/** 横に払って替えられる項目の位置を示す点。押しても替わる */
export default function LevelDots({
  label,
  items,
  index,
  onChange,
  tip,
}: LevelDotsProps) {
  return (
    <div className="relative -my-1 flex h-6 items-center justify-center">
      <div
        role="group"
        aria-label={label}
        className={cn(
          "flex transition-opacity duration-300",
          tip && "opacity-0",
        )}
      >
        {items.map((item, i) => (
          <button
            key={item}
            type="button"
            aria-label={item}
            title={item}
            aria-pressed={i === index}
            onClick={() => onChange(i)}
            className="group flex h-6 w-6 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-bpim-text"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full bg-bpim-text transition-[transform,opacity] duration-200 motion-reduce:transition-none",
                i === index ? "scale-125" : "opacity-30 group-hover:opacity-60",
              )}
            />
          </button>
        ))}
      </div>
      <span
        role="status"
        className={cn(
          "pointer-events-none absolute flex items-center gap-1 text-xs font-bold whitespace-nowrap transition-opacity duration-300",
          !tip && "opacity-0",
        )}
      >
        {tip && (
          <>
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
            {tip}
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          </>
        )}
      </span>
    </div>
  );
}
