import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 目標 BPI との差の段。AAA 達成表の配色（表の慣習に合わせた固定色）。
 * 背景がテーマで変わらないので、薄い色と濃い色の上の文字もテーマによらない色にする
 */
const STEP = {
  none: "bg-bpim-surface-2 text-bpim-text",
  far: "bg-[#FF3131] text-white",
  behind: "bg-[#FF8C8C] text-slate-950",
  near: "bg-[#FFE999] text-slate-950",
  even: "bg-[#EAEFF9] text-slate-950",
  ahead: "bg-[#6C9BD2] text-slate-950",
  wellAhead: "bg-[#187FC4] text-white",
  top: "bg-[#003567] text-white",
} as const;

export type AaaTileStep = keyof typeof STEP;

export interface AaaTileProps extends Omit<ComponentProps<"div">, "title"> {
  step: AaaTileStep;
  title: ReactNode;
  /** 曲名の後ろに添える難易度の頭文字 */
  difficulty: string;
  /** 目標との差。右上のバッジに出し、未プレイは省く */
  gap?: string;
  target: { label: string; value: ReactNode };
  mine: { label: string; value: ReactNode };
  /** ツールチップを開いている */
  active?: boolean;
}

/** AAA 達成表の 1 曲。目標との差の段で塗り、目標値と自分の値を大きく並べる */
export default function AaaTile({
  step,
  title,
  difficulty,
  gap,
  target,
  mine,
  active = false,
  className,
  ...props
}: AaaTileProps) {
  return (
    <div
      className={cn(
        "flex cursor-help flex-col gap-2 rounded-lg p-2.5 transition-shadow duration-150 select-none",
        active && "ring-2 ring-bpim-primary",
        STEP[step],
        className,
      )}
      style={{ touchAction: "manipulation" }}
      {...props}
    >
      <div className="flex items-center justify-between gap-1">
        <h5 className="min-w-0 truncate text-xs font-bold">
          {title} <span className="font-num opacity-70">[{difficulty}]</span>
        </h5>
        {gap && (
          <span className="shrink-0 rounded-full bg-slate-950/75 px-1.5 py-0.5 font-num text-2xs leading-none font-bold text-white tabular-nums">
            {gap}
          </span>
        )}
      </div>
      <dl className="flex items-end justify-between gap-2">
        {[target, mine].map((item, i) => (
          <div
            key={item.label}
            className={cn("flex flex-col", i === 1 && "items-end")}
          >
            <dt className="text-2xs font-bold opacity-70">{item.label}</dt>
            <dd className="font-num text-lg leading-tight font-extrabold tabular-nums">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
