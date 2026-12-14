import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  /** 値の後ろに小さく付ける単位（位・曲 等） */
  unit?: ReactNode;
  /** 値の下に出す補足。前回比など */
  sub?: ReactNode;
  /** sub の色。前回比の増減に使う */
  trend?: "up" | "down" | "flat";
  size?: "md" | "lg";
  className?: string;
}

const TREND_CLASS = {
  up: "text-bpim-success",
  down: "text-bpim-danger",
  flat: "text-bpim-muted",
} as const;

/** ラベルと大きい数値の組。BPI・順位・件数などの要約に使う */
export default function StatTile({
  label,
  value,
  unit,
  sub,
  trend = "flat",
  size = "md",
  className,
}: StatTileProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <Text
        variant="inherit"
        as="span"
        className="truncate text-2xs font-bold text-bpim-muted"
      >
        {label}
      </Text>
      <Text
        variant="inherit"
        as="span"
        className="flex items-baseline gap-0.5 text-bpim-text"
      >
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "font-mono font-black tabular-nums",
            size === "lg" ? "text-3xl" : "text-xl",
          )}
        >
          {value}
        </Text>
        {unit && (
          <Text
            variant="inherit"
            as="span"
            className="text-xs font-bold text-bpim-muted"
          >
            {unit}
          </Text>
        )}
      </Text>
      {sub && (
        <Text
          variant="inherit"
          as="span"
          className={cn("text-2xs font-bold tabular-nums", TREND_CLASS[trend])}
        >
          {sub}
        </Text>
      )}
    </div>
  );
}
