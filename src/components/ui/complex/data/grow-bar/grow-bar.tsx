import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { animateSpring } from "@/lib/motion";

export interface GrowBarProps {
  /** 高さ（親の高さに対する割合。`"70%"` 等） */
  height: string;
  /** 塗りの色（チャートの系列色） */
  color: string;
  /** 上端の線の色。自分とライバルを見分ける（省くと線なし） */
  edgeColor?: string;
  /** ライバル等の比べる側を薄く描く */
  faint?: boolean;
  /** 1 目盛りの高さ（親の高さに対する %）。渡すと目盛りで区切り、数を数えられるようにする */
  segment?: number;
  /** 伸びはじめを遅らせる（左から順に伸ばす） */
  delay?: string;
}

/** 下から伸びて現れる縦棒。値が変わると前の高さから伸び縮みする。分布グラフの 1 本 */
export default function GrowBar({
  height,
  color,
  edgeColor,
  faint = false,
  segment,
  delay,
}: GrowBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastHeight = useRef<number | null>(null);

  useLayoutEffect(() => {
    const next = parseFloat(height);
    const from = lastHeight.current;
    lastHeight.current = next;
    if (from === null || from === next || !(next > 0)) return;
    animateSpring(ref.current, [
      { transform: `scaleY(${from / next})` },
      { transform: "none" },
    ]);
  }, [height]);

  return (
    <div
      ref={ref}
      data-capture-no-anim=""
      className={cn(
        "w-full origin-bottom animate-[bpimBarIn_0.65s_var(--ease-spring)_backwards] motion-reduce:animate-none",
        segment !== undefined && "segments-y",
        faint && "opacity-45",
      )}
      style={
        {
          height,
          backgroundColor: color,
          borderTop: edgeColor ? `2px solid ${edgeColor}` : undefined,
          animationDelay: delay,
          "--segment":
            segment === undefined
              ? undefined
              : `${(segment / parseFloat(height)) * 100}%`,
        } as CSSProperties
      }
    />
  );
}
