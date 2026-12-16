import type { LucideIcon } from "lucide-react";
import type { TendencyVerdict } from "@/types/stats/elementTendency";
import { cn } from "@/lib/utils";

const VERDICTS: Partial<
  Record<TendencyVerdict, { label: string; className: string }>
> = {
  strong: { label: "得意", className: "bg-bpim-info/20 text-bpim-info" },
  weak: { label: "苦手", className: "bg-bpim-warning/20 text-bpim-warning" },
};

/**
 * 得意・苦手のラベル。どちらでもなければ何も出さない
 * @param icon 誰の判定かを示すアイコン。owner は読み上げ用の名前
 */
export default function VerdictBadge({
  verdict,
  icon: Icon,
  owner,
}: {
  verdict: TendencyVerdict | null;
  icon?: LucideIcon;
  owner?: string;
}) {
  const v = verdict && VERDICTS[verdict];
  if (!v) return null;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold",
        v.className,
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {owner && <span className="sr-only">{owner}</span>}
      {v.label}
    </span>
  );
}
