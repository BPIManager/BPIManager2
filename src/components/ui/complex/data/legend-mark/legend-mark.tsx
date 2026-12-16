import { cn } from "@/lib/utils";

const TONE = {
  primary: { fill: "bg-bpim-primary", line: "border-bpim-primary" },
  warning: { fill: "bg-bpim-warning", line: "border-bpim-warning" },
  muted: { fill: "bg-bpim-muted", line: "border-bpim-muted" },
} as const;

export interface LegendMarkProps {
  /** dot は点、band は幅の帯、dash は点線 */
  kind: "dot" | "band" | "dash";
  tone?: keyof typeof TONE;
}

/** グラフの凡例の前に置く小さな印。グラフ側の描き方（点・帯・点線）に合わせる */
export default function LegendMark({
  kind,
  tone = "primary",
}: LegendMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block shrink-0",
        kind === "dot" && cn("h-2 w-2 rounded-full", TONE[tone].fill),
        kind === "band" && cn("h-2 w-3 rounded-sm opacity-20", TONE[tone].fill),
        kind === "dash" &&
          cn("h-px w-3 border-t border-dashed", TONE[tone].line),
      )}
    />
  );
}
