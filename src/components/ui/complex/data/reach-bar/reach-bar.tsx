import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface ReachBarProps {
  /** 長さ（0〜100 の %） */
  percent: number;
  /** 1 目盛りの長さ（percent と同じ基準の %）。渡すと目盛りで区切る */
  segment?: number;
  /** 塗りの色（BPI の色等） */
  color: string;
  /** ライバル等の比べる側を薄く描く */
  faint?: boolean;
  /** 太さ。行ごとに 1 本だけのときは lg にする */
  size?: "sm" | "lg";
  /** 伸びはじめを遅らせる（秒）。上から順に伸ばす */
  delay?: number;
}

/** 左から伸びて現れる横棒。帯ごとの値を比べるグラフの 1 本 */
export default function ReachBar({
  percent,
  segment,
  color,
  faint = false,
  size = "sm",
  delay = 0,
}: ReachBarProps) {
  const style = {
    width: `${percent}%`,
    backgroundColor: color,
    animationDelay: `${delay}s`,
    "--segment":
      segment === undefined ? undefined : `${(segment / percent) * 100}%`,
  } as CSSProperties;
  return (
    <div
      data-capture-no-anim=""
      className={cn(
        "origin-left animate-[bpimBarInX_0.5s_ease-out_both] motion-reduce:animate-none",
        size === "lg" ? "h-5" : "h-3",
        segment !== undefined && "segments-x",
        faint && "opacity-45",
      )}
      style={style}
    />
  );
}
