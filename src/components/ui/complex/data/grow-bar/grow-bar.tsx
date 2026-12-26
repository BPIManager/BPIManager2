import { useCallback, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { animateSpring, BOING_MS, boing, playWhenVisible } from "@/lib/motion";

export interface GrowBarProps {
  /** 高さ（親の高さに対する割合。`"70%"` 等） */
  height: string;
  /** 塗りの色（チャートの系列色） */
  color: string;
  /** 上端の線の色。自分とライバルを見分ける（省くと線なし） */
  edgeColor?: string;
  /** ライバル等の比べる側を薄く描く */
  faint?: boolean;
  /** 伸びはじめを遅らせる（左から順に伸ばす） */
  delay?: string;
}

/** 下から伸びて現れる縦棒。値が変わると前の高さから伸び縮みする。分布グラフの 1 本 */
export default function GrowBar({
  height,
  color,
  edgeColor,
  faint = false,
  delay,
}: GrowBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const lastHeight = useRef<number | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    ref.current = el;
    return playWhenVisible(el);
  }, []);

  useLayoutEffect(() => {
    const next = parseFloat(height);
    const from = lastHeight.current;
    lastHeight.current = next;
    if (from === null || from === next || !(next > 0)) return;
    const frames = Array.from({ length: 33 }, (_, i) => {
      const scale = from / next + (1 - from / next) * boing(i / 32);
      return { transform: `scaleY(${scale})` };
    });
    animateSpring(ref.current, frames, {
      duration: BOING_MS,
      easing: "linear",
    });
  }, [height]);

  return (
    <div
      ref={attach}
      data-capture-no-anim=""
      className={cn(
        "w-full origin-bottom rounded-t-sm animate-[bpimBarIn_0.75s_var(--ease-boing)_backwards] motion-reduce:animate-none",
        faint && "opacity-45",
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
