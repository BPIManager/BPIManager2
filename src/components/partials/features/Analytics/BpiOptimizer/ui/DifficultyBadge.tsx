import { cn } from "@/lib/utils";
import { DIFF_COLORS } from "@/constants/theme/difficultyColors";
import Text from "@/components/ui/complex/layout/box/text";

const DifficultyBadge = ({
  difficulty,
  size = "sm",
  className,
}: {
  difficulty: string;
  size?: "xs" | "sm";
  className?: string;
}) => (
  <Text
    shrink={0}
    rounded
    textStyle={size === "xs" ? "label" : "bodyStrong"}
    tone="onAccent"
    padX={size === "xs" ? "xs" : "sm"}
    padY="xs"
    className={cn(DIFF_COLORS[difficulty], className)}
  >
    {difficulty.charAt(0)}
  </Text>
);

export default DifficultyBadge;
