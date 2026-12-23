import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 目標 BPI との差の段。AAA 達成表の配色（表の慣習に合わせた固定色）。
 * 背景がテーマで変わらないので、薄い色と濃い色の上の文字もテーマによらない色にする
 */
const STEP = {
  none: "bg-bpim-surface-2 text-bpim-text",
  far: "bg-[#FF3131] text-bpim-text",
  behind: "bg-[#FF8C8C] text-slate-950",
  near: "bg-[#FFE999] text-slate-950",
  even: "bg-[#EAEFF9] text-slate-950",
  ahead: "bg-[#6C9BD2] text-bpim-text",
  wellAhead: "bg-[#187FC4] text-white",
  top: "bg-[#003567] text-white",
} as const;

export type AaaTileStep = keyof typeof STEP;

export interface AaaTileProps extends Omit<ComponentProps<"div">, "title"> {
  step: AaaTileStep;
  title: ReactNode;
  /** 曲名の後ろに添える難易度の頭文字 */
  difficulty: string;
  target: { label: string; value: ReactNode };
  mine: { label: string; value: ReactNode };
  /** ツールチップを開いている */
  active?: boolean;
}

/** AAA 達成表の 1 曲。目標との差の段で塗り、目標値と自分の値を並べる */
export default function AaaTile({
  step,
  title,
  difficulty,
  target,
  mine,
  active = false,
  className,
  ...props
}: AaaTileProps) {
  return (
    <div
      className={cn(
        "relative flex cursor-help flex-col gap-2 rounded-md border p-3 transition-[transform,box-shadow] duration-150 ease-out select-none",
        active
          ? "z-10 scale-105 border-white shadow-2xl"
          : "border-bpim-border hover:scale-[1.04] hover:shadow-xl",
        STEP[step],
        className,
      )}
      style={{ touchAction: "manipulation" }}
      {...props}
    >
      <h5 className="truncate text-xs font-bold">
        {title} <span className="font-mono opacity-60">[{difficulty}]</span>
      </h5>
      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <span className="text-2xs font-bold opacity-60">{target.label}</span>
          <span className="font-mono text-sm font-bold">{target.value}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-2xs font-bold opacity-60">{mine.label}</span>
          <span className="font-mono text-sm font-bold">{mine.value}</span>
        </div>
      </div>
    </div>
  );
}
