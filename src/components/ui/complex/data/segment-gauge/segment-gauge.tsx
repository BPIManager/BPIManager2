import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export interface SegmentGaugeProps {
  /** 点いている割合（0〜1） */
  value: number;
  /** 前の値（0〜1）。ここから value までを、伸びた分として濃く塗る */
  from?: number;
  /** xs は一覧の行の中に置く細いもの */
  size?: "xs" | "sm" | "md";
  /** 目盛りの数。1 目盛りがきりのよい量になる数にする（0〜100 を 50 なら 1 目盛り 2） */
  segments: number;
  /** 塗りの色。省くと親の文字色 */
  color?: string;
}

const SIZE = { xs: "h-1.5", sm: "h-2.5", md: "h-4" } as const;

/** 目盛りの並んだ横のゲージ。点いていない目盛りも薄く見せて、全体のどこにいるかを伝える */
export default function SegmentGauge({
  value,
  from,
  size = "md",
  segments,
  color,
}: SegmentGaugeProps) {
  const to = clamp(value) * 100;
  const base = from === undefined ? to : Math.min(clamp(from) * 100, to);
  const layer =
    "absolute inset-0 bg-current transition-[clip-path] duration-650 ease-spring motion-reduce:transition-none";
  return (
    <div
      aria-hidden
      className={cn("relative w-full segments-x", SIZE[size])}
      style={{ color, "--segment": `${100 / segments}%` } as CSSProperties}
    >
      <div className="absolute inset-0 bg-current opacity-20" />
      <div
        className={cn(layer, from !== undefined && "opacity-55")}
        style={{ clipPath: `inset(0 ${100 - base}% 0 0)` }}
      />
      <div
        className={layer}
        style={{ clipPath: `inset(0 ${100 - to}% 0 ${base}%)` }}
      />
    </div>
  );
}
