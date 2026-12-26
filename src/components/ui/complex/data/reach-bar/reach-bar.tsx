import { cn } from "@/lib/utils";
import { playWhenVisible } from "@/lib/motion";

export interface ReachBarProps {
  /** 長さ（0〜100 の %） */
  percent: number;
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
  color,
  faint = false,
  size = "sm",
  delay = 0,
}: ReachBarProps) {
  const style = {
    width: `${percent}%`,
    backgroundColor: color,
    animationDelay: `${delay}s`,
  };
  return (
    <div
      ref={playWhenVisible}
      data-capture-no-anim=""
      className={cn(
        "origin-left animate-[bpimBarInX_0.75s_var(--ease-boing)_both] motion-reduce:animate-none",
        size === "lg" ? "h-4 rounded-sm" : "h-3 rounded-sm",
        faint && "opacity-45",
      )}
      style={style}
    />
  );
}
