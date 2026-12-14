import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

export interface ScoreDeltaProps {
  value: number;
  unit: "bpi" | "ex";
  className?: string;
}

export default function ScoreDelta({ value, unit, className }: ScoreDeltaProps) {
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : Minus;
  const color =
    value > 0
      ? "text-bpim-success"
      : value < 0
        ? "text-bpim-danger"
        : "text-bpim-muted";

  return (
    <Text
      variant="inherit"
      as="span"
      className={cn(
        "inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums",
        color,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {value > 0 && "+"}
      {unit === "bpi" ? value.toFixed(2) : value}
    </Text>
  );
}
