import { cn } from "@/lib/utils";
import { DIFF_COLORS } from "@/constants/theme/difficultyColors";
import Surface from "@/components/ui/complex/layout/surface/surface";

const DifficultyBadge = ({
  difficulty,
  size = "sm",
  className,
}: {
  difficulty: string;
  size?: "xs" | "sm";
  className?: string;
}) => (
  <Surface
    as="span"
    variant="ghost"
    shape="chip"
    shrink={0}
    textStyle={size === "xs" ? "label" : "bodyStrong"}
    tone="onAccent"
    padX={size === "xs" ? "xs" : "sm"}
    padY="xs"
    className={cn(DIFF_COLORS[difficulty], className)}
  >
    {difficulty.charAt(0)}
  </Surface>
);

export default DifficultyBadge;
