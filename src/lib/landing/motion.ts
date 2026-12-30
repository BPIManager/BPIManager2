export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 0〜1 をなめらかに加速・減速させる */
export const ease = (t: number) => t * t * (3 - 2 * t);

/** p が a から b へ進む間に 0 から 1 へ動く */
export const segment = (p: number, a: number, b: number) =>
  ease(clamp01((p - a) / (b - a)));

export type Keyframe = readonly [at: number, value: number];

/** キーフレームの間をなめらかにつないだ、p の位置での値 */
export const keyframes = (p: number, frames: readonly Keyframe[]): number => {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [t0, v0] = frames[i - 1];
    const [t1, v1] = frames[i];
    if (p < t1) return v0 + (v1 - v0) * ease((p - t0) / (t1 - t0));
  }
  return frames[frames.length - 1][1];
};

/**
 * 止まった状態から動き出し、行き過ぎずに 1 で止まる（臨界減衰）
 * @param t 放してからの秒数
 * @param speed 大きいほど軽く、速く着く
 */
export const glide = (t: number, speed: number): number =>
  t <= 0 ? 0 : 1 - (1 + speed * t) * Math.exp(-speed * t);

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** スマホ向けの並べ方に切り替える幅。CSS の max-width: 760px と揃える */
export const NARROW_PX = 760;

/**
 * 画面に見えている間だけ、経過秒を渡して毎フレーム呼ぶ
 * @returns 止める関数
 */
export const playWhileVisible = (
  el: Element,
  threshold: number,
  step: (seconds: number) => void,
): (() => void) => {
  let frame = 0;
  let last = 0;
  const loop = (now: number) => {
    // タブを離れて戻ったときに一気に進まないよう上限を付ける
    step(Math.max(0, Math.min(0.05, (now - last) / 1000)));
    last = now;
    frame = requestAnimationFrame(loop);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      cancelAnimationFrame(frame);
      if (!entries[entries.length - 1].isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    },
    { threshold },
  );
  observer.observe(el);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
};
