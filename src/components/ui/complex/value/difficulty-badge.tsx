import { DIFFICULTY_BADGE_COLORS, DIFFICULTY_TINT_COLORS } from "@/constants/theme/difficultyColors";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

type DifficultyBadgeProps = {
  difficulty: string;
  size?: "xs" | "sm" | "md";
  className?: string;
} & (
  | { variant?: "compact" | "name" | "tinted"; level?: never }
  | { variant?: "detail" | "level"; level: number }
);

export default function DifficultyBadge({
  difficulty,
  size = "sm",
  className,
  level,
  variant = level === undefined ? "compact" : "detail",
}: DifficultyBadgeProps) {
  const code = difficulty.toUpperCase();
  const background = DIFFICULTY_BADGE_COLORS[code] ?? "bg-bpim-surface-2";
  const accent = DIFFICULTY_TINT_COLORS[code] ?? "#94a3b8";
  const compact = variant === "compact" || variant === "tinted";
  const content =
    variant === "level" ? level
    : variant === "detail" ? `☆${level} ${code}`
    : compact ? code.charAt(0)
    : code;

  return (
    <Text
      variant="inherit"
      as="span"
      title={variant === "level" ? `${code} ☆${level}` : code}
      style={variant === "tinted" ? { backgroundColor: `${accent}33`, color: accent } : undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-sm text-xs font-bold leading-none text-white",
        variant !== "tinted" && background,
        variant === "compact" && (size === "xs" ? "h-4 w-4 text-[10px]" : "h-4.5 w-5"),
        variant === "level" && "h-4.5 w-8 tabular-nums",
        variant === "name" && "px-1.5 py-0.5",
        variant === "detail" && (size === "md" ? "px-2 py-1" : "px-1.5 py-1 text-[10px]"),
        variant === "tinted" && "px-1.5 py-0.5 text-[10px]",
        className,
      )}
    >
      {compact ? (
        <>
          <span aria-hidden>{content}</span>
          <span className="sr-only">{code}</span>
        </>
      ) : content}
    </Text>
  );
}
