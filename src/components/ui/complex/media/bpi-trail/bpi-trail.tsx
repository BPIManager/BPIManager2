import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { playWhenVisible } from "@/lib/motion";

export interface BpiTrailPoint {
  /** 時刻（ミリ秒） */
  time: number;
  bpi: number;
}

export interface BpiTrailProps {
  /** 古い順。2 点に満たないときは何も描かない */
  points: BpiTrailPoint[];
}

/** 線の右端と、いちばん高い点・低い点の位置（%） */
const RIGHT = 97;
const TOP = 22;
const BOTTOM = 88;

const toPositions = (points: BpiTrailPoint[]) => {
  const values = points.map((p) => p.bpi);
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const start = points[0].time;
  const span = points[points.length - 1].time - start;
  return points.map((p, i) => ({
    x: (span > 0 ? (p.time - start) / span : i / (points.length - 1)) * RIGHT,
    y:
      range > 0
        ? BOTTOM - ((p.bpi - min) / range) * (BOTTOM - TOP)
        : (TOP + BOTTOM) / 2,
  }));
};

/** カードの地に敷く総合BPIの推移。親を relative・isolate にする。左から描き、最後の点だけが脈打つ */
export default function BpiTrail({ points }: BpiTrailProps) {
  if (points.length < 2) return null;
  const at = toPositions(points);
  const end = at[at.length - 1];
  const line = `M${at.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L")}`;
  const dot: CSSProperties = { left: `${end.x}%`, top: `${end.y}%` };

  return (
    <span
      // 値が変わったら、もう一度左から描く
      key={line}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 text-bpim-ink"
    >
      <svg
        ref={playWhenVisible}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full animate-[bpimReveal_1.8s_cubic-bezier(0.3,0.7,0.2,1)_both] motion-reduce:animate-none"
      >
        <path
          d={`${line}L100 ${end.y}L100 100L0 100Z`}
          fill="currentColor"
          opacity={0.1}
        />
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          opacity={0.42}
        />
      </svg>
      {[
        "opacity-0 animate-[bpimPing_2.4s_ease-out_1.8s_infinite] motion-reduce:hidden",
        "opacity-70 animate-[bpimFadeIn_0.3s_ease-out_1.5s_backwards] motion-reduce:animate-none",
      ].map((motion) => (
        <span
          key={motion}
          ref={playWhenVisible}
          style={dot}
          className={cn(
            "absolute -mt-1.25 -ml-1.25 h-2.5 w-2.5 rounded-full bg-current",
            motion,
          )}
        />
      ))}
    </span>
  );
}
