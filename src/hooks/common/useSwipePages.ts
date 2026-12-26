import { useEffect, useRef, type RefObject } from "react";
import { animateSpring } from "@/lib/motion";

/** この距離（px）か速さ（px/ms）を越えて離すと替わる */
const DISTANCE = 56;
const SPEED = 0.4;

const fade = (x: number) => 1 - Math.min(0.6, Math.abs(x) / 200);

interface SwipePages {
  /** 指の動きを見る範囲 */
  area: RefObject<HTMLElement | null>;
  /** 指についてくる中身 */
  body: RefObject<HTMLElement | null>;
  index: number;
  count: number;
  onChange: (index: number) => void;
}

/** 今の中身を送り出し、替えてから反対側より入れる。from は指で動かした分（px） */
async function turnPage(
  el: HTMLElement | null,
  { index, count, onChange }: SwipePages,
  next: number,
  from = 0,
) {
  if (!el || next === index || next < 0 || next >= count) return;
  if (
    typeof el.animate !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ) {
    onChange(next);
    return;
  }
  const dir = next > index ? -1 : 1;
  const out = el.animate(
    [
      { transform: `translateX(${from}px)`, opacity: fade(from) },
      { transform: `translateX(${dir * 120}px)`, opacity: 0 },
    ],
    { duration: 130, easing: "ease-in", fill: "forwards" },
  );
  await out.finished.catch(() => {});
  onChange(next);
  out.cancel();
  animateSpring(el, [
    { transform: `translateX(${-dir * 90}px)`, opacity: 0 },
    { transform: "none", opacity: 1 },
  ]);
}

/**
 * 横に払うと、中身が指についてきて次・前へ替わる。端では重くなって戻る。
 *
 * @returns 払ったときと同じ動きで替える関数（点などを押したとき用）
 */
export function useSwipePages(options: SwipePages) {
  const { area, body } = options;
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    const zone = area.current;
    const el = body.current;
    if (!zone || !el) return;
    let start: { x: number; y: number; time: number } | null = null;
    let swiping = false;
    let dx = 0;

    const paint = (x: number) => {
      el.style.transform = x ? `translateX(${x}px)` : "";
      el.style.opacity = x ? String(fade(x)) : "";
    };
    const onStart = (e: TouchEvent) => {
      swiping = false;
      start =
        e.touches.length === 1
          ? {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              time: e.timeStamp,
            }
          : null;
    };
    const onMove = (e: TouchEvent) => {
      if (!start) return;
      const x = e.touches[0].clientX - start.x;
      const y = e.touches[0].clientY - start.y;
      if (!swiping) {
        if (Math.abs(x) < 6 && Math.abs(y) < 6) return;
        if (Math.abs(x) <= Math.abs(y) * 1.2) {
          start = null;
          return;
        }
        swiping = true;
      }
      if (e.cancelable) e.preventDefault();
      const { index, count } = latest.current;
      const isEnd = (x > 0 && index === 0) || (x < 0 && index === count - 1);
      dx = x;
      paint(x * (isEnd ? 0.2 : 0.8));
    };
    const onEnd = (e: TouchEvent) => {
      if (!swiping || !start) return;
      const isFast =
        Math.abs(dx) > 24 &&
        Math.abs(dx) / Math.max(1, e.timeStamp - start.time) > SPEED;
      const { index, count } = latest.current;
      const next = index + (dx < 0 ? 1 : -1);
      const from = new DOMMatrix(getComputedStyle(el).transform).m41;
      swiping = false;
      start = null;
      paint(0);
      if (
        e.type === "touchend" &&
        (Math.abs(dx) > DISTANCE || isFast) &&
        next >= 0 &&
        next < count
      )
        void turnPage(el, latest.current, next, from);
      else
        animateSpring(el, [
          { transform: `translateX(${from}px)` },
          { transform: "none" },
        ]);
    };

    zone.addEventListener("touchstart", onStart, { passive: true });
    zone.addEventListener("touchmove", onMove, { passive: false });
    zone.addEventListener("touchend", onEnd);
    zone.addEventListener("touchcancel", onEnd);
    return () => {
      zone.removeEventListener("touchstart", onStart);
      zone.removeEventListener("touchmove", onMove);
      zone.removeEventListener("touchend", onEnd);
      zone.removeEventListener("touchcancel", onEnd);
    };
  }, [area, body]);

  return (next: number) => void turnPage(body.current, options, next);
}
