import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface ReachBarProps {
  /** 長さ（0〜100 の %） */
  percent: number;
  /** 塗りの色（BPI の色等） */
  color: string;
  /** ライバル等の比べる側を薄く描く */
  faint?: boolean;
  /** 伸びはじめを遅らせる（秒）。上から順に伸ばす */
  delay?: number;
}

/** 左から伸びて現れる横棒。帯ごとの値を比べるグラフの 1 本 */
export default function ReachBar({
  percent,
  color,
  faint = false,
  delay = 0,
}: ReachBarProps) {
  const style: CSSProperties = {
    width: `${percent}%`,
    backgroundColor: color,
    animationDelay: `${delay}s`,
  };
  return (
    <div
      data-capture-no-anim=""
      className={cn(
        "h-2.5 origin-left animate-[bpimBarInX_0.5s_ease-out_both] rounded-r-sm motion-reduce:animate-none",
        faint && "opacity-45",
      )}
      style={style}
    />
  );
}
