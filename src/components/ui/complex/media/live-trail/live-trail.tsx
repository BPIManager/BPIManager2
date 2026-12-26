import { useEffect, useMemo, useRef } from "react";
import { whenVisible } from "@/lib/motion";
import type { BpiTrailPoint } from "@/components/ui/complex/media/bpi-trail/bpi-trail";

export interface LiveTrailProps {
  /** 古い順。2 点に満たないときは何も描かない */
  points: BpiTrailPoint[];
}

/** 線を何点で描くか。値が替わっても点の数を揃え、高さだけを動かせるようにする */
const COUNT = 120;
const RIGHT = 97;
const TOP = 22;
const BOTTOM = 88;
const DRAW_MS = 1500;
const MORPH_MS = 700;

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const progress = (elapsed: number, duration: number) =>
  Math.min(1, Math.max(0, elapsed / duration));

const rangeOf = (points: BpiTrailPoint[]) => {
  const values = points.map((p) => p.bpi);
  return Math.max(...values) - Math.min(...values);
};

/** 横に等間隔の点での高さ（%）。伸び幅が baseRange より大きいほど、線を高くする */
const toHeights = (points: BpiTrailPoint[], baseRange: number) => {
  const range = rangeOf(points);
  const min = Math.min(...points.map((p) => p.bpi));
  const ratio = Math.min(1.12, Math.max(0.5, range / (baseRange || range)));
  const start = points[0].time;
  const span = points[points.length - 1].time - start || 1;
  let k = 0;
  return Array.from({ length: COUNT }, (_, i) => {
    if (range === 0) return (TOP + BOTTOM) / 2;
    const time = start + (span * i) / (COUNT - 1);
    while (k < points.length - 2 && points[k + 1].time < time) k++;
    const [a, b] = [points[k], points[k + 1]];
    const bpi =
      a.bpi + (b.bpi - a.bpi) * progress(time - a.time, b.time - a.time || 1);
    return BOTTOM - ((bpi - min) / range) * (BOTTOM - TOP) * ratio;
  });
};

/** 先端が reveal（0〜1）まで伸びた線 */
const toPath = (heights: number[], reveal: number) => {
  const at = easeInOut(reveal) * (COUNT - 1);
  const k = Math.min(COUNT - 2, Math.floor(at));
  const x = (at / (COUNT - 1)) * RIGHT;
  const y = heights[k] + (heights[k + 1] - heights[k]) * (at - k);
  const passed = heights
    .slice(0, k + 1)
    .map((h, i) => `${((i / (COUNT - 1)) * RIGHT).toFixed(2)} ${h.toFixed(2)}`);
  return {
    x,
    y,
    line: `M${passed.join("L")}L${x.toFixed(2)} ${y.toFixed(2)}`,
    end: reveal >= 1 ? 100 : x,
  };
};

/** 面の地に敷く総合BPIの推移。親を relative・isolate にする。出たときは線の先が右端まで伸び、値が替わったときは高さだけが動く */
export default function LiveTrail({ points }: LiveTrailProps) {
  const root = useRef<HTMLSpanElement>(null);
  /** 描いている途中の高さ・線を伸ばし始めた時刻・高さの基準。値が替わっても引き継ぐ */
  const drawn = useRef<{
    heights: number[];
    since: number | null;
    baseRange: number;
  } | null>(null);
  const isDrawable = points.length >= 2;
  const key = useMemo(
    () => points.map((p) => `${p.time}:${p.bpi}`).join(),
    [points],
  );

  useEffect(() => {
    const el = root.current;
    if (!el || !isDrawable) return;
    const [area, line] = el.querySelectorAll("path");
    const dot = el.querySelector<HTMLElement>("[data-dot]");
    const baseRange = drawn.current?.baseRange || rangeOf(points);
    const target = toHeights(points, baseRange);
    const from = drawn.current?.heights ?? target;
    const state = (drawn.current ??= {
      heights: target,
      since: null,
      baseRange,
    });

    const draw = (reveal: number, morph: number) => {
      const m = easeOut(morph);
      state.heights = target.map((h, i) => from[i] + (h - from[i]) * m);
      const path = toPath(state.heights, reveal);
      line.setAttribute("d", path.line);
      area.setAttribute(
        "d",
        `${path.line}L${path.end} ${path.y}L${path.end} 120L0 120Z`,
      );
      if (dot) {
        dot.style.left = `${path.x}%`;
        dot.style.top = `${path.y}%`;
      }
    };

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      draw(1, 1);
      return;
    }

    let raf = 0;
    const run = () => {
      const start = performance.now();
      const since = (state.since ??= start);
      const tick = (now: number) => {
        draw(progress(now - since, DRAW_MS), progress(now - start, MORPH_MS));
        if (now - since < DRAW_MS || now - start < MORPH_MS)
          raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (state.since !== null) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    draw(0, 1);
    const stop = whenVisible(el, run);
    return () => {
      stop();
      cancelAnimationFrame(raf);
    };
    // points は取り直すたびに別の配列になるので、中身が同じなら動かさない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isDrawable]);

  if (!isDrawable) return null;
  return (
    <span
      ref={root}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 text-bpim-ink"
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <path fill="currentColor" opacity={0.1} />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          opacity={0.42}
        />
      </svg>
      <span data-dot className="absolute -mt-1.25 -ml-1.25 h-2.5 w-2.5">
        <span className="absolute inset-0 animate-[bpimPing_2.4s_ease-out_1.8s_infinite] rounded-full bg-current opacity-0 motion-reduce:hidden" />
        <span className="absolute inset-0 rounded-full bg-current opacity-70" />
      </span>
    </span>
  );
}
