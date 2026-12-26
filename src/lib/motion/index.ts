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

/** 棒が 1 割ほど行き過ぎて戻る曲線。CSS 側は globals.css の --ease-boing */
export const BOING_MS = 750;
export const boing = (t: number) => spring(t, 0.6);

/** recharts の Bar に展開して渡す */
export const BOING_CHART = {
  animationEasing: boing,
  animationDuration: BOING_MS,
} as const;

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
    el.animate(keyframes, { easing: SPRING_EASING, ...base });
  } catch {
    // linear() を読めない古いブラウザ
    el.animate(keyframes, { ...base, easing: FALLBACK_EASING });
  }
}

/** 読み込み画面が開き始めたときに window へ送るイベント。覆っている間は html[data-splash] が付く */
export const SPLASH_OPEN_EVENT = "bpim:splash-open";

/**
 * 要素が画面に入ったら 1 度だけ呼ぶ。読み込み画面に覆われている間は、開くまで待つ。
 * @returns 監視をやめる関数
 */
export function whenVisible(el: Element, callback: () => void): () => void {
  if (typeof IntersectionObserver === "undefined") {
    callback();
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      if (document.documentElement.dataset.splash === undefined) callback();
      else window.addEventListener(SPLASH_OPEN_EVENT, callback, { once: true });
    },
    { threshold: 0.3 },
  );
  observer.observe(el);
  return () => {
    observer.disconnect();
    window.removeEventListener(SPLASH_OPEN_EVENT, callback);
  };
}

/**
 * CSS アニメーションを、要素が画面に入るまで始めずに待たせる。ref にそのまま渡す。
 * @returns 監視をやめる関数（React が要素を外すときに呼ぶ）
 */
export function playWhenVisible(
  el: HTMLElement | SVGElement | null,
): (() => void) | undefined {
  if (!el || typeof IntersectionObserver === "undefined") return;
  // 画像に写すとき（useShareResult）は、まだ始めていない動きも止めて、出き上がった形にする
  el.dataset.captureNoAnim ??= "keep";
  el.style.animationPlayState = "paused";
  // 伸びる前の要素は幅や高さが 0 なので、大きさの変わらない親で見る
  return whenVisible(el.parentElement ?? el, () => {
    el.style.animationPlayState = "";
  });
}
