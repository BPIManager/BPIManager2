import { CLEAR_LAMP_COLORS } from "@/constants/theme/clearLampColors";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

export default function ClearLamp({ state, variant = "label" }: { state?: string | null; variant?: "label" | "bar" }) {
  const label = state ?? "NO PLAY";

  if (variant === "bar") {
    return <div className={cn("absolute inset-y-0 left-0 z-10 w-1", CLEAR_LAMP_COLORS[label] ?? CLEAR_LAMP_COLORS["NO PLAY"])} role="img" aria-label={label} />;
  }

  return (
    <Inline asChild inline align="center" gap="sm">
      <Text variant="inherit" size="xs" color="text">
        <Text
          variant="inherit"
          as="span"
          aria-hidden
          className={cn(
            "h-3 w-1 shrink-0 rounded-full",
            CLEAR_LAMP_COLORS[label] ?? CLEAR_LAMP_COLORS["NO PLAY"],
          )}
        />
        {label}
      </Text>
    </Inline>
  );
}
