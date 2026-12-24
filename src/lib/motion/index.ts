/** ばねの長さ・減衰比・並んだ要素の時間差。値の使い分けは docs/design-guidelines/motion.md */
export const SPRING_MS = 650;
const DAMPING = 0.72;
export const STAGGER_MS = 45;

const spring = (t: number, damping: number): number => {
  if (t >= 1) return 1;
  const w = damping * (7 / damping);
  const wd = (7 / damping) * Math.sqrt(1 - damping * damping);
  return (
    1 - Math.exp(-w * t) * (Math.cos(wd * t) + (w / wd) * Math.sin(wd * t))
  );
};

/** 少し行き過ぎて戻るばねの曲線（CSS の linear()）。CSS 側は globals.css の --ease-spring */
export const SPRING_EASING = `linear(${Array.from({ length: 33 }, (_, i) =>
  Number(spring(i / 32, DAMPING).toFixed(3)),
).join(",")})`;

const FALLBACK_EASING = "cubic-bezier(.2,.9,.3,1)";

/**
 * 要素をばねで動かす。動きを減らす設定と、Web Animations の無い環境では何もしない。
 * @param keyframes - 最後は止まった状態にする
 */
export function animateSpring(
  el: Element | null | undefined,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {},
): void {
  if (!el || typeof el.animate !== "function") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const base = { duration: SPRING_MS, ...options };
  try {
    el.animate(keyframes, { ...base, easing: SPRING_EASING });
  } catch {
    // linear() を読めない古いブラウザ
    el.animate(keyframes, { ...base, easing: FALLBACK_EASING });
  }
}
