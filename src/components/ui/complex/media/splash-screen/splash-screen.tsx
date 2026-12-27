import { useCallback, useEffect, useRef } from "react";
import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import { SPLASH_OPEN_EVENT } from "@/lib/motion";
import { startHaze } from "@/lib/splash/haze";

export interface SplashScreenProps {
  /** true で開きはじめる */
  leaving: boolean;
  /** 開き終わった（動きを減らす設定では、すぐ呼ぶ） */
  onGone: () => void;
  /** 読み上げ用の名前 */
  label: string;
}

const reducesMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** 覆うのをやめて、下で待たせていた動きを始める */
const release = () => {
  if (document.documentElement.dataset.splash === undefined) return;
  delete document.documentElement.dataset.splash;
  window.dispatchEvent(new Event(SPLASH_OPEN_EVENT));
};

/** ヘッダーのロゴを、左のバーから 1 本ずつ立ち上げる。ドット絵のロゴは下から出す */
const raiseHeaderLogo = () => {
  const logo = document.querySelector<SVGElement>(
    '[data-slot="app-header"] svg',
  );
  if (!logo) return;
  const bars = logo.querySelectorAll<SVGElement>("[data-logo-bar]");
  const options: KeyframeAnimationOptions = {
    duration: 520,
    easing: "cubic-bezier(.3,1.7,.45,1)",
    fill: "backwards",
  };
  if (bars.length === 0) {
    logo.animate?.(
      [{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { ...options, delay: 420 },
    );
    return;
  }
  bars.forEach((bar, i) => {
    bar.style.transformBox = "fill-box";
    bar.style.transformOrigin = "bottom";
    bar.animate?.([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], {
      ...options,
      delay: 420 + i * 120,
    });
  });
};

/** サイトを開いたときに全体を覆う画面。開くときはタイルが消え、もやが薄れる */
export default function SplashScreen({
  leaving,
  onGone,
  label,
}: SplashScreenProps) {
  const root = useRef<HTMLDivElement>(null);
  const haze = useCallback(
    (canvas: HTMLCanvasElement | null) =>
      canvas && !reducesMotion() ? startHaze(canvas) : undefined,
    [],
  );

  useEffect(() => {
    if (reducesMotion()) {
      onGone();
      return;
    }
    document.documentElement.dataset.splash = "";
    return release;
  }, [onGone]);

  useEffect(() => {
    const el = root.current;
    if (!leaving || !el) return;
    release();
    if (typeof el.animate !== "function") {
      onGone();
      return;
    }
    // タイルは一度ふくらんでから、順に回りながら消える
    el.querySelectorAll<HTMLElement>("[data-tile]").forEach((tile, i) => {
      const { transform, opacity } = getComputedStyle(tile);
      tile.style.animation = "none";
      tile.animate(
        [
          { transform, opacity },
          { transform: "rotate(0) scale(1.18)", opacity: 1, offset: 0.35 },
          { transform: "rotate(90deg) scale(0)", opacity: 0 },
        ],
        {
          duration: 380,
          delay: i * 45,
          easing: "cubic-bezier(.4,0,.6,1)",
          fill: "forwards",
        },
      );
    });
    el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 480,
      delay: 200,
      easing: "ease-in-out",
      fill: "forwards",
    }).onfinish = onGone;
    const frame = requestAnimationFrame(raiseHeaderLogo);
    return () => cancelAnimationFrame(frame);
  }, [leaving, onGone]);

  return (
    <div
      ref={root}
      data-splash-root
      className={`fixed inset-0 z-2000 flex items-center justify-center bg-bpim-bg motion-reduce:hidden ${
        leaving
          ? "pointer-events-none"
          : "animate-[bpimSplashGiveUp_0s_12s_forwards]"
      }`}
    >
      <canvas
        ref={haze}
        aria-hidden
        className="absolute inset-0 h-full w-full"
      />
      <div className="relative">
        <TileLoader size="xl" tone="primary" label={label} />
      </div>
    </div>
  );
}
