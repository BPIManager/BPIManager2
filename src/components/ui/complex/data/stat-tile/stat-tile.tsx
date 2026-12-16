import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  /** 値の右に小さく添える単位（曲・回など） */
  unit?: ReactNode;
  /** 値の下に置く補足（前回比など） */
  sub?: ReactNode;
  tone?: "default" | "primary" | "success" | "danger" | "warning";
  className?: string;
}

const TONE_CLASS = {
  default: "text-bpim-text",
  primary: "text-bpim-primary",
  success: "text-bpim-success",
  danger: "text-bpim-danger",
  warning: "text-bpim-warning",
} as const;

/**
 * ラベルと大きい数値の組。カードの中で使う前提で、ボーダーを持たない tint のブロックにする。
 */
export default function StatTile({
  label,
  value,
  unit,
  sub,
  tone = "default",
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-xl bg-bpim-surface-2 p-3",
        className,
      )}
    >
      <span className="truncate text-xs text-bpim-muted">{label}</span>
      <span className="flex items-baseline gap-1">
        <span
          className={cn(
            "truncate font-mono text-xl font-black",
            TONE_CLASS[tone],
          )}
        >
          {value}
        </span>
        {unit && <span className="text-xs text-bpim-muted">{unit}</span>}
      </span>
      {sub && <span className="text-xs text-bpim-muted">{sub}</span>}
    </div>
  );
}
