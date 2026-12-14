import { DIFFICULTY_BADGE_COLORS } from "@/constants/theme/difficultyColors";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export default function DifficultyBadge({
  difficulty,
}: {
  difficulty: string;
}) {
  const code = difficulty.toUpperCase();
  return (
    <Text
      variant="inherit"
      as="span"
      title={difficulty}
      className={cn(
        "inline-flex h-4.5 w-5 shrink-0 items-center justify-center rounded-sm text-xs font-bold leading-none text-white",
        DIFFICULTY_BADGE_COLORS[code] ?? "bg-slate-700",
      )}
    >
      <span aria-hidden>{code.charAt(0)}</span>
      <Text variant="inherit" as="span" className="sr-only">
        {code}
      </Text>
    </Text>
  );
}
