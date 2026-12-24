import { cn } from "@/lib/utils";

const TONE = {
  /** 自分の側。カードの種類の色 */
  primary: {
    fill: "bg-bpim-primary",
    text: "text-bpim-on-primary",
    edge: "text-bpim-text",
  },
  /** 相手の側 */
  overlay: {
    fill: "bg-bpim-overlay",
    text: "text-bpim-text",
    edge: "text-bpim-text",
  },
  /** どちらでもない分 */
  neutral: {
    fill: "bg-bpim-muted",
    text: "text-bpim-bg",
    edge: "text-bpim-muted",
  },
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
  midline = false,
}: {
  segments: StackedBarSegment[];
  /** 中央に線を引き、左の区間が半分を超えたかを見せる */
  midline?: boolean;
}) {
  const total = segments.reduce((s, x) => s + x.count, 0) || 1;
  const pct = segments.map((s) => (s.count / total) * 100);
  const first = segments[0];
  const last = segments[segments.length - 1];
  return (
    <div className="relative h-6 w-full overflow-hidden">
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
                  "relative flex h-full items-center px-2 font-num text-sm font-extrabold",
                  TONE[s.tone].fill,
                  TONE[s.tone].text,
                )}
              >
                {s.count}
              </span>
            )}
          </div>
        ))}
      </div>
      {midline && (
        <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-bpim-surface" />
      )}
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
