import { playWhenVisible } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface RankBreakdownItem {
  label: string;
  count: number;
  /** 目標に届いている分。カードの種類の色で塗り、残りは灰色にする */
  achieved: boolean;
}

/** 上のランクほど濃く塗る */
const ACHIEVED_OPACITY = [1, 0.7, 0.5, 0.35, 0.25];
const REST_OPACITY = [0.6, 0.42, 0.28, 0.18, 0.1];

const shade = (steps: number[], index: number) =>
  steps[Math.min(index, steps.length - 1)];

/** DJ RANK ごとの曲数を 1 本の棒に積み、下にランク名と曲数を並べる。達成した分だけ色を付ける */
export default function RankBreakdown({
  items,
}: {
  /** 達成した分を先に、上のランクから並べたもの */
  items: RankBreakdownItem[];
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0) || 1;
  const achievedCount = items.filter((item) => item.achieved).length;
  const painted = items.map((item, i) => ({
    ...item,
    fill: item.achieved ? "bg-bpim-primary" : "bg-bpim-muted",
    opacity: item.achieved
      ? shade(ACHIEVED_OPACITY, i)
      : shade(REST_OPACITY, i - achievedCount),
  }));
  return (
    <div className="flex w-full flex-col gap-2">
      <div
        aria-hidden
        ref={playWhenVisible}
        className="flex h-6 w-full animate-[bpimReveal_0.65s_ease-out_backwards] gap-0.5 overflow-hidden rounded-sm motion-reduce:animate-none"
      >
        {painted.map((item, i) => (
          <span
            key={i}
            className={cn("h-full min-w-0.5", item.fill)}
            style={{
              width: `${(item.count / total) * 100}%`,
              opacity: item.opacity,
            }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {painted.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5 text-xs">
            <span
              aria-hidden
              className={cn("size-2.5 rounded-xs", item.fill)}
              style={{ opacity: item.opacity }}
            />
            <span
              className={cn(
                "font-bold",
                item.achieved ? "text-bpim-primary" : "text-bpim-muted",
              )}
            >
              {item.label}
            </span>
            <span className="font-num font-bold text-bpim-text">
              {item.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
