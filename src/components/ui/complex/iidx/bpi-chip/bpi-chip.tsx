import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";

const VARIANT = {
  /** BPI の色で塗る */
  fill: "rounded-sm",
  /** BPI の色の枠と薄い塗り（ランキングの総合 BPI） */
  outline: "min-w-18 rounded-lg border p-2 text-bpim-text",
} as const;

const SIZE = {
  xs: "px-1",
  sm: "px-2 py-0.5",
} as const;

export interface BpiChipProps {
  bpi: number;
  /** 小数の桁数 */
  digits?: number;
  variant?: keyof typeof VARIANT;
  /** fill の札の大きさ */
  size?: keyof typeof SIZE;
  /** 値の代わりに出す文字（未プレイ等） */
  children?: ReactNode;
}

/** BPI の値を、高さに応じた色の札で見せる */
export default function BpiChip({
  bpi,
  digits = 2,
  variant = "fill",
  size = "sm",
  children,
}: BpiChipProps) {
  const { bg, color } = getBpiColorStyle(bpi);
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center text-xs font-bold tabular-nums",
        VARIANT[variant],
        variant === "fill" && SIZE[size],
      )}
      style={
        variant === "fill"
          ? { backgroundColor: bg, color }
          : { borderColor: bg, backgroundColor: `${bg}22` }
      }
    >
      {children ?? bpi.toFixed(digits)}
    </span>
  );
}
