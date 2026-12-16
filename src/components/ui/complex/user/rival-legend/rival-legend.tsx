import { cn } from "@/lib/utils";

export interface RivalLegendProps {
  myName: string;
  rivalName: string;
  /** dot は棒・点・レーダー、line は折れ線（ライバルは破線） */
  marker?: "dot" | "line";
  className?: string;
}

/**
 * 自分とライバルを重ねたグラフの凡例。系列色は自分が primary、ライバルが warning。
 */
export default function RivalLegend({
  myName,
  rivalName,
  marker = "dot",
  className,
}: RivalLegendProps) {
  const line = marker === "line";
  return (
    <div className={cn("flex items-center gap-3 text-xs font-bold", className)}>
      <span className="flex items-center gap-1.5 text-bpim-primary">
        <span
          className={
            line
              ? "h-0.5 w-3 bg-bpim-primary"
              : "h-2 w-2 rounded-full bg-bpim-primary"
          }
          aria-hidden
        />
        {myName}
      </span>
      <span className="flex items-center gap-1.5 text-bpim-warning">
        <span
          className={
            line
              ? "w-3 border-t-2 border-dashed border-bpim-warning"
              : "h-2 w-2 rounded-full bg-bpim-warning"
          }
          aria-hidden
        />
        {rivalName}
      </span>
    </div>
  );
}
