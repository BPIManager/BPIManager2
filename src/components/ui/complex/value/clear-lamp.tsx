import { CLEAR_LAMP_COLORS } from "@/constants/theme/clearLampColors";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

export default function ClearLamp({
  state,
  variant = "label",
  label = state || "NO PLAY",
  className,
}: {
  state?: string | null;
  variant?: "label" | "bar" | "marker";
  label?: string;
  className?: string;
}) {
  const color = CLEAR_LAMP_COLORS[state || "NO PLAY"] ?? CLEAR_LAMP_COLORS["NO PLAY"];
  const markerClass = "h-3 w-1 shrink-0 rounded-full";

  if (variant !== "label") {
    return (
      <span
        role="img"
        aria-label={label}
        className={cn(variant === "bar" ? "absolute inset-y-0 left-0 z-10 w-1" : markerClass, color, className)}
      />
    );
  }

  return (
    <Inline asChild inline align="center" gap="sm">
      <Text variant="inherit" size="xs" color="text" className={className}>
        <Text
          variant="inherit"
          as="span"
          aria-hidden
          className={cn(markerClass, color)}
        />
        {label}
      </Text>
    </Inline>
  );
}
