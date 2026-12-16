import { cn } from "@/lib/utils";

export interface CountBadgeProps {
  count: number;
  /** primary は新着のお知らせ、danger は未読の通知 */
  tone?: "primary" | "danger";
  /** これを超えたら「99+」のように丸める */
  max?: number;
}

/** アイコンボタンの右上に重ねる件数。0 件のときは描かない */
export default function CountBadge({
  count,
  tone = "primary",
  max = 99,
}: CountBadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 font-mono text-2xs font-bold text-bpim-text ring-2 ring-bpim-bg",
        tone === "danger" ? "bg-bpim-danger" : "bg-bpim-primary",
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}
