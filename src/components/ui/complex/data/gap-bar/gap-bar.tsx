import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const PAINT = {
  primary: "bg-bpim-primary",
  info: "bg-bpim-info",
  warning: "bg-bpim-warning",
  muted: "bg-bpim-muted",
} as const;

export interface GapBarProps {
  /** 差。null なら棒を出さない */
  gap: number | null;
  /** 棒が端まで届く差の大きさ */
  max: number;
  paint?: keyof typeof PAINT;
  /** 棒の前に置くもの（見出し・人のアイコン） */
  leading?: ReactNode;
  /** 棒の後ろに出す差の文字 */
  label?: string;
}

/** 中央を 0 にした差の棒。プラスは右へ、マイナスは左へ伸びる */
export default function GapBar({
  gap,
  max,
  paint = "muted",
  leading,
  label,
}: GapBarProps) {
  const width = gap === null ? 0 : Math.min(Math.abs(gap) / max, 1) * 50;
  const positive = (gap ?? 0) >= 0;
  return (
    <span className="flex items-center gap-3">
      {leading}
      <span className="relative block h-2 flex-1 rounded-full bg-bpim-overlay">
        <span
          className={cn(
            "absolute inset-y-0 rounded-sm",
            PAINT[paint],
            positive ? "left-1/2" : "right-1/2",
          )}
          style={{ width: `${width}%` }}
        />
        <span className="absolute -inset-y-1 left-1/2 w-px bg-bpim-muted" />
      </span>
      <span className="w-12 shrink-0 text-right text-xs font-bold text-bpim-text tabular-nums">
        {label}
      </span>
    </span>
  );
}
