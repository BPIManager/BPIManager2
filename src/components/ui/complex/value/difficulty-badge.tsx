import { DIFFICULTY_BADGE_COLORS } from "@/constants/theme/difficultyColors";
import { cn } from "@/lib/utils";

export default function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const code = difficulty.toUpperCase();
  return (
    <span
      title={difficulty}
      className={cn(
        "inline-flex h-4.5 w-5 shrink-0 items-center justify-center rounded-sm text-xs font-bold leading-none text-white",
        DIFFICULTY_BADGE_COLORS[code] ?? "bg-slate-700",
      )}
    >
      <span aria-hidden>{code.charAt(0)}</span>
      <span className="sr-only">{code}</span>
    </span>
  );
}
