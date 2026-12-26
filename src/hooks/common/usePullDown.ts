import { useEffect, useRef, type RefObject } from "react";
import { animateSpring } from "@/lib/motion";
import { findAppScroller } from "@/utils/common/appScroller";

/** 離したときに onRelease を呼ぶ距離（px） */
const THRESHOLD = 88;
/** 引くほど重くなる */
const rubber = (d: number) => 190 * (1 - Math.exp(-d / 230));

/**
 * いちばん上でさらに下へ引くと、中身が指についてくる。しきい値を越えて離すと onRelease を呼ぶ。
 * 引いた割合は --pull（0〜1）、越えたことは data-armed で page に付ける。
 */
export function usePullDown(
  page: RefObject<HTMLElement | null>,
  onRelease: () => void,
) {
  const release = useRef(onRelease);
  useEffect(() => {
    release.current = onRelease;
  });

  useEffect(() => {
    const el = page.current;
    const scroller = findAppScroller(el);
    if (!el || !scroller) return;
    // ブラウザの引っ張り更新と重ならないようにする
    scroller.style.overscrollBehaviorY = "none";
    let start: { x: number; y: number } | null = null;
    let pulling = false;
    let offset = 0;
    let armed = false;

    const paint = (d: number) => {
      offset = d;
      el.style.transform = d ? `translateY(${d}px)` : "";
      el.style.setProperty("--pull", String(Math.min(1, d / THRESHOLD)));
      const next = d >= THRESHOLD;
      if (next === armed) return;
      armed = next;
      el.toggleAttribute("data-armed", armed);
      if (armed) navigator.vibrate?.(8);
    };
    const onStart = (e: TouchEvent) => {
      pulling = false;
      start =
        e.touches.length === 1 && scroller.scrollTop <= 0
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      if (!pulling) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (dy <= Math.abs(dx) || scroller.scrollTop > 0) {
          start = null;
          return;
        }
        pulling = true;
      }
      if (e.cancelable) e.preventDefault();
      paint(rubber(Math.max(0, dy)));
    };
    const onEnd = (e: TouchEvent) => {
      if (!pulling) return;
      const from = offset;
      const opens = armed && e.type === "touchend";
      pulling = false;
      start = null;
      paint(0);
      animateSpring(el, [
        { transform: `translateY(${from}px)` },
        { transform: "none" },
      ]);
      if (opens) release.current();
    };

    scroller.addEventListener("touchstart", onStart, { passive: true });
    scroller.addEventListener("touchmove", onMove, { passive: false });
    scroller.addEventListener("touchend", onEnd);
    scroller.addEventListener("touchcancel", onEnd);
    return () => {
      scroller.style.overscrollBehaviorY = "";
      scroller.removeEventListener("touchstart", onStart);
      scroller.removeEventListener("touchmove", onMove);
      scroller.removeEventListener("touchend", onEnd);
      scroller.removeEventListener("touchcancel", onEnd);
    };
  }, [page]);
}
