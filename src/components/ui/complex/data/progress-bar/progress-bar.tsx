import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  /** 進み具合（0〜1）。分からないときは null */
  ratio: number | null;
  /** xs は行の下に添える細線、md は少し太い（ダウンロード等、主な表示のとき） */
  size?: "xs" | "sm" | "md";
  /** success は達成したとき */
  tone?: "primary" | "success";
  "aria-label"?: string;
  className?: string;
}

/** 処理の進み具合を示す細い横棒。幅ではなく scaleX で伸ばす */
export default function ProgressBar({
  ratio,
  size = "sm",
  tone = "primary",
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
        { xs: "h-0.5", sm: "h-1.5", md: "h-2" }[size],
        className,
      )}
    >
      <div
        className={cn(
          "h-full origin-left transition-transform duration-200 motion-reduce:transition-none",
          tone === "primary" ? "bg-bpim-primary" : "bg-bpim-success",
        )}
        style={{ transform: `scaleX(${r})` }}
      />
    </div>
  );
}
