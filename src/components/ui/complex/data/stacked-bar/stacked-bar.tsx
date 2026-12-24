import { cn } from "@/lib/utils";

const TONE = {
  primary: { fill: "bg-bpim-primary", edge: "text-bpim-warning" },
  neutral: { fill: "bg-bpim-overlay", edge: "text-bpim-muted" },
  danger: { fill: "bg-bpim-danger", edge: "text-bpim-primary" },
} as const;

export interface StackedBarSegment {
  count: number;
  tone: keyof typeof TONE;
}

/** 幅がこの割合（%）より狭い区間は、数を中に書かない */
const INSIDE_MIN = 12;

/**
 * 件数の内訳を 1 本の横棒に積む（勝ち/引き分け/負け等）。
 * 狭くて中に書けない両端の数は、棒の端に重ねて書く
 */
export default function StackedBar({
  segments,
}: {
  segments: StackedBarSegment[];
}) {
  const total = segments.reduce((s, x) => s + x.count, 0) || 1;
  const pct = segments.map((s) => (s.count / total) * 100);
  const first = segments[0];
  const last = segments[segments.length - 1];
  return (
    <div className="relative h-5 w-full overflow-hidden">
      <div className="flex h-full w-full animate-[bpimReveal_0.65s_ease-out_backwards] motion-reduce:animate-none">
        {segments.map((s, i) => (
          <div
            key={i}
            className={cn(
              "relative flex h-full items-center",
              i === 0 ? "justify-start" : "justify-end",
            )}
            style={{ width: `${pct[i]}%` }}
          >
            <span className={cn("absolute inset-0", TONE[s.tone].fill)} />
            {pct[i] > INSIDE_MIN && (
              <span
                className={cn(
                  "relative flex h-full items-center px-1.5 font-num text-xs font-bold text-white",
                  TONE[s.tone].fill,
                )}
              >
                {s.count}
              </span>
            )}
          </div>
        ))}
      </div>
      {first && pct[0] <= INSIDE_MIN && first.count > 0 && (
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 left-0.5 -translate-y-1/2 text-2xs font-bold",
            TONE[first.tone].edge,
          )}
        >
          {first.count}
        </span>
      )}
      {segments.length > 1 &&
        pct[pct.length - 1] <= INSIDE_MIN &&
        last.count > 0 && (
          <span
            className={cn(
              "pointer-events-none absolute top-1/2 right-0.5 -translate-y-1/2 text-2xs font-bold",
              TONE[last.tone].edge,
            )}
          >
            {last.count}
          </span>
        )}
    </div>
  );
}
