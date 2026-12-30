import { clamp01, prefersReducedMotion } from "@/lib/landing/motion";

/** 横送りの前後で止めておく長さ（画面の高さに対する割合） */
const HOLD_RATIO = 0.16;
/** 横に送る条件。CSS で留める条件と揃える */
const PIN_QUERY =
  "(prefers-reduced-motion: no-preference) and (min-height: 521px)";
const RISE_PX = 70;

export interface RailElements {
  /** 縦の長さを持つ外枠。--base と --run で伸びる */
  rail: HTMLElement;
  /** 画面に留める枠 */
  pin: HTMLElement;
  /** 横に送るカードの列 */
  row: HTMLElement;
  /** 主役のカードが変わるたびに、その番号を渡す */
  onMain?: (index: number) => void;
}

/**
 * 縦スクロールの分だけカードの列を横へ送り、右端まで行くと縦へ戻す
 * @returns 止める関数
 */
export const startRail = ({
  rail,
  pin,
  row,
  onMain,
}: RailElements): (() => void) => {
  const query = window.matchMedia(PIN_QUERY);
  const section = rail.parentElement;
  const images = [...row.querySelectorAll<HTMLElement>("[data-rise]")];
  let distance = 0;
  let hold = 0;
  let base = { width: 0, height: 0 };
  let touchX: number | null = null;
  let main = -1;

  // 送った割合をカードの番号に直す。留めない画面では、列そのものの横スクロールから求める
  const updateMain = (passed: number) => {
    const progress = distance
      ? passed / distance
      : row.scrollLeft / Math.max(1, row.scrollWidth - row.clientWidth);
    const next = Math.round(clamp01(progress) * (row.children.length - 1));
    if (next === main) return;
    main = next;
    onMain?.(next);
  };

  const move = () => {
    const passed = -rail.getBoundingClientRect().top - hold;
    row.style.transform = distance
      ? `translate3d(${-Math.max(0, Math.min(distance, passed))}px,0,0)`
      : "";
    updateMain(passed);
    if (prefersReducedMotion()) return;
    const height = window.innerHeight;
    for (const image of images) {
      const top = image.parentElement?.getBoundingClientRect().top ?? 0;
      const k = clamp01((top - height * 0.45) / (height * 0.6));
      image.style.transform = `translateY(${k * RISE_PX}px)`;
    }
  };

  const fit = () => {
    // アドレスバーの出入りでは長さを変えない（下の節の位置がずれるため）
    const width = window.innerWidth;
    const height = pin.clientHeight;
    if (
      width !== base.width ||
      Math.abs(height - base.height) > base.height * 0.3
    )
      base = { width, height };
    const last = row.lastElementChild as HTMLElement;
    const edge = parseFloat(getComputedStyle(row).paddingRight);
    const rowWidth = last.offsetLeft - row.offsetLeft + last.offsetWidth + edge;
    distance = query.matches ? Math.max(0, rowWidth - pin.clientWidth) : 0;
    hold = distance ? base.height * HOLD_RATIO : 0;
    rail.style.setProperty("--base", `${base.height}px`);
    rail.style.setProperty("--run", `${distance + hold * 2}px`);
    section?.toggleAttribute("data-pinned", distance > 0);
    move();
  };

  const onTouchStart = (e: TouchEvent) => {
    touchX = e.touches[0].clientX;
  };
  // 指で横に払ったときも、縦に送ったのと同じだけ進める
  const onTouchMove = (e: TouchEvent) => {
    const x = e.touches[0].clientX;
    const top = rail.getBoundingClientRect().top;
    const pinned = top <= 1 && -top <= distance + hold * 2;
    if (distance && touchX !== null && pinned) window.scrollBy(0, touchX - x);
    touchX = x;
  };

  fit();
  const observer = new ResizeObserver(fit);
  observer.observe(pin);
  query.addEventListener("change", fit);
  window.addEventListener("scroll", move, { passive: true });
  row.addEventListener("scroll", move, { passive: true });
  pin.addEventListener("touchstart", onTouchStart, { passive: true });
  pin.addEventListener("touchmove", onTouchMove, { passive: true });
  return () => {
    observer.disconnect();
    query.removeEventListener("change", fit);
    window.removeEventListener("scroll", move);
    row.removeEventListener("scroll", move);
    pin.removeEventListener("touchstart", onTouchStart);
    pin.removeEventListener("touchmove", onTouchMove);
  };
};
