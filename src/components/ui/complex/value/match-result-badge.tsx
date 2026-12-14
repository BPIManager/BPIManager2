import { Crown, Minus, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export interface MatchResultBadgeProps {
  result: "win" | "draw" | "loss";
  label: string;
}

const RESULTS = {
  win: { icon: Crown, color: "bg-bpim-success/10 text-bpim-success" },
  draw: { icon: Minus, color: "bg-bpim-overlay text-bpim-muted" },
  loss: { icon: Swords, color: "bg-bpim-danger/10 text-bpim-danger" },
};

export default function MatchResultBadge({
  result,
  label,
}: MatchResultBadgeProps) {
  const { icon: Icon, color } = RESULTS[result];
  return (
    <Text
      variant="inherit"
      as="span"
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap",
        color,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {label}
    </Text>
  );
}
