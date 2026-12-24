import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 目標 BPI との差の段。AAA 達成表の配色（表の慣習に合わせた固定色） */
const STEP = {
  none: "transparent",
  far: "#FF3131",
  behind: "#FF8C8C",
  near: "#FFD54A",
  even: "#B9C6E0",
  ahead: "#6C9BD2",
  wellAhead: "#187FC4",
  top: "#0A5CAB",
} as const;

export type AaaTileStep = keyof typeof STEP;

export interface AaaTileProps extends Omit<ComponentProps<"div">, "title"> {
  step: AaaTileStep;
  title: ReactNode;
  /** 曲名の後ろに添える難易度の頭文字 */
  difficulty: string;
  /** 目標との差。大きく出す */
  gap: string;
  target: { label: string; value: ReactNode };
  mine: { label: string; value: ReactNode };
  /** ツールチップを開いている */
  active?: boolean;
}

/** AAA 達成表の 1 曲。目標との差を大きく出し、その段の色を左端と地に敷く */
export default function AaaTile({
  step,
  title,
  difficulty,
  gap,
  target,
  mine,
  active = false,
  className,
  style,
  ...props
}: AaaTileProps) {
  return (
    <div
      className={cn(
        "flex cursor-help flex-col gap-1 rounded-lg border-l-4 bg-bpim-surface p-2.5 transition-colors duration-150 select-none",
        active && "ring-2 ring-bpim-primary",
        className,
      )}
      style={{
        touchAction: "manipulation",
        borderLeftColor: STEP[step],
        backgroundImage: `linear-gradient(color-mix(in srgb, ${STEP[step]} ${active ? 26 : 14}%, transparent) 0 0)`,
        ...style,
      }}
      {...props}
    >
      <h5 className="truncate text-xs font-bold">
        {title} <span className="font-num text-bpim-muted">[{difficulty}]</span>
      </h5>
      <span className="font-num text-xl leading-tight font-extrabold">
        {gap}
      </span>
      <dl className="flex justify-between gap-2 text-2xs text-bpim-muted">
        {[target, mine].map((item) => (
          <div key={item.label} className="flex gap-1">
            <dt>{item.label}</dt>
            <dd className="font-num font-bold">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
