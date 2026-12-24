import { cn } from "@/lib/utils";

const TONE = {
  default: { fill: "bg-bpim-text", line: "border-bpim-text" },
  primary: { fill: "bg-bpim-primary", line: "border-bpim-primary" },
  warning: { fill: "bg-bpim-warning", line: "border-bpim-warning" },
  muted: { fill: "bg-bpim-muted", line: "border-bpim-muted" },
  success: { fill: "bg-bpim-success", line: "border-bpim-success" },
  danger: { fill: "bg-bpim-danger", line: "border-bpim-danger" },
} as const;

export interface LegendMarkProps {
  /** dot は点、band は幅の帯、line は実線、dash は破線、dotted は点線 */
  kind: "dot" | "band" | "line" | "dash" | "dotted";
  tone?: keyof typeof TONE;
  /** チャートの系列色をそのまま使うとき（tone より優先） */
  color?: string;
}

/** グラフの凡例の前に置く小さな印。グラフ側の描き方（点・帯・点線）に合わせる */
export default function LegendMark({
  kind,
  tone = "primary",
  color,
}: LegendMarkProps) {
  return (
    <span
      aria-hidden
      style={
        color
          ? kind === "dash" || kind === "dotted"
            ? { borderColor: color }
            : { backgroundColor: color }
          : undefined
      }
      className={cn(
        "inline-block shrink-0",
        kind === "dot" && cn("h-2 w-2 rounded-full", TONE[tone].fill),
        kind === "band" && cn("h-2 w-3 rounded-sm opacity-20", TONE[tone].fill),
        kind === "line" && cn("h-0.5 w-3 rounded-full", TONE[tone].fill),
        kind === "dash" &&
          cn("h-px w-3 border-t border-dashed", TONE[tone].line),
        kind === "dotted" &&
          cn("h-px w-3 border-t-2 border-dotted", TONE[tone].line),
      )}
    />
  );
}
