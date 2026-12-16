import type { ReactNode } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** 増えたときの色。減ったら danger、変わらなければ muted */
const UP = {
  success: { text: "text-bpim-success", fill: "bg-bpim-success/10" },
  primary: { text: "text-bpim-primary", fill: "bg-bpim-primary/10" },
  /** 順位が上がった等 */
  warning: { text: "text-bpim-warning", fill: "bg-bpim-warning/10" },
} as const;
const DOWN = { text: "text-bpim-danger", fill: "bg-bpim-danger/10" };
const FLAT = { text: "text-bpim-muted", fill: "bg-bpim-overlay" };

const SIZE = {
  /** 値の横に添える小さな差 */
  sm: { text: "text-2xs font-bold", icon: "h-2.5 w-2.5", gap: "gap-0.5" },
  md: { text: "text-xs font-bold", icon: "h-3 w-3", gap: "gap-1" },
} as const;

export type DeltaUp = keyof typeof UP;

const colorsOf = (value: number, up: DeltaUp, downTone: boolean) =>
  value > 0 ? UP[up] : value < 0 && downTone ? DOWN : FLAT;

export interface DeltaProps {
  value: number;
  /** 小数の桁数 */
  digits?: number;
  /** 増えたときの色 */
  up?: DeltaUp;
  /** 減ったときも赤くする。false なら減っても控えめな色 */
  downTone?: boolean;
  /** 符号を付けず大きさだけ出す（向きはアイコンで見せる） */
  abs?: boolean;
  /** pill は薄く塗った丸い札にする */
  variant?: "text" | "pill";
  size?: keyof typeof SIZE;
}

/** 前との差。増減の向きをアイコンと色で見せる */
export default function Delta({
  value,
  digits = 0,
  up = "success",
  downTone = true,
  abs = false,
  variant = "text",
  size = "sm",
}: DeltaProps) {
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : Minus;
  const c = colorsOf(value, up, downTone);
  const s = SIZE[size];
  const n = (abs ? Math.abs(value) : value).toFixed(digits);
  return (
    <span
      className={cn(
        "inline-flex items-center tabular-nums",
        s.text,
        s.gap,
        c.text,
        variant === "pill" && cn("rounded-full px-2 py-0.5", c.fill),
      )}
    >
      <Icon className={cn("shrink-0", s.icon)} aria-hidden />
      {!abs && value > 0 ? `+${n}` : n}
    </span>
  );
}

/** 増減の色で薄く塗った面（差のアイコン・アニメーションを載せる）。文字色も同じ色にする */
export function DeltaFill({
  value,
  up = "success",
  children,
}: {
  value: number;
  up?: DeltaUp;
  children: ReactNode;
}) {
  const c = colorsOf(value, up, true);
  return (
    <span className={cn("inline-flex shrink-0 rounded-xl p-3", c.fill, c.text)}>
      {children}
    </span>
  );
}
