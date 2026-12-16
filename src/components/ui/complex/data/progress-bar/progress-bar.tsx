import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  /** 進み具合（0〜1）。分からないときは null */
  ratio: number | null;
  /** md は少し太い（ダウンロード等、主な表示のとき） */
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
}

/** 処理の進み具合を示す細い横棒。幅ではなく scaleX で伸ばす */
export default function ProgressBar({
  ratio,
  size = "sm",
  className,
  ...aria
}: ProgressBarProps) {
  const r = Math.min(Math.max(ratio ?? 0, 0), 1);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={ratio !== null ? Math.round(r * 100) : undefined}
      {...aria}
      className={cn(
        "w-full overflow-hidden rounded-full bg-bpim-overlay",
        size === "sm" ? "h-1.5" : "h-2",
        className,
      )}
    >
      <div
        className="h-full origin-left bg-bpim-primary transition-transform duration-200 motion-reduce:transition-none"
        style={{ transform: `scaleX(${r})` }}
      />
    </div>
  );
}
