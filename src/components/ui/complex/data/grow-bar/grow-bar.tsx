import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface GrowBarProps {
  /** 高さ（CSS の長さ。親の高さに対する % 等） */
  height: CSSProperties["height"];
  /** 塗りの色（チャートの系列色） */
  color: string;
  /** 上端の線の色。自分とライバルを見分ける（省くと線なし） */
  edgeColor?: string;
  /** ライバル等の比べる側を薄く描く */
  faint?: boolean;
  /** 伸びはじめを遅らせる（左から順に伸ばす） */
  delay?: string;
}

/** 下から伸びて現れる縦棒。分布グラフの 1 本 */
export default function GrowBar({
  height,
  color,
  edgeColor,
  faint = false,
  delay,
}: GrowBarProps) {
  return (
    <div
      data-capture-no-anim=""
      className={cn(
        "w-full origin-bottom animate-[bounceGrow_0.6s_ease-out_both] rounded-t-xs",
        faint ? "opacity-45" : "opacity-90",
      )}
      style={{
        height,
        backgroundColor: color,
        borderTop: edgeColor ? `2px solid ${edgeColor}` : undefined,
        animationDelay: delay,
      }}
    />
  );
}
