import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { playWhenVisible } from "@/lib/motion";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export interface SegmentGaugeProps {
  /** 点いている割合（0〜1） */
  value: number;
  /** 前の値（0〜1）。ここから value までを、伸びた分として濃く塗る */
  from?: number;
  /** xs は一覧の行の中に置く細いもの */
  size?: "xs" | "sm" | "md";
  /** 1 曲ずつ等、数えられるものの件数。渡すと 1 件ごとに区切る（多すぎるときは区切らない） */
  segments?: number;
  /** 塗りの色。省くと親の文字色 */
  color?: string;
}

const SIZE = { xs: "h-1.5", sm: "h-2", md: "h-3" } as const;

/** これより多いと切れ目が細かくなり、数えられない */
const MAX_SEGMENTS = 20;

/** 横のゲージ。残りも薄く見せて、全体のどこにいるかを伝える */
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
    "absolute inset-0 animate-[bpimReveal_0.75s_var(--ease-boing)_backwards] bg-current transition-[clip-path] duration-750 ease-boing motion-reduce:animate-none motion-reduce:transition-none";
  const divided = segments !== undefined && segments <= MAX_SEGMENTS;
  return (
    <div
      aria-hidden
      className={cn(
        "relative w-full overflow-hidden rounded-full",
        divided && "segments-x",
        SIZE[size],
      )}
      style={
        {
          color,
          "--segment": divided ? `${100 / segments}%` : undefined,
        } as CSSProperties
      }
    >
      <div className="absolute inset-0 bg-current opacity-20" />
      <div
        ref={playWhenVisible}
        className={cn(layer, from !== undefined && "opacity-55")}
        style={{ clipPath: `inset(0 ${100 - base}% 0 0)` }}
      />
      <div
        ref={playWhenVisible}
        className={layer}
        style={{ clipPath: `inset(0 ${100 - to}% 0 ${base}%)` }}
      />
    </div>
  );
}
