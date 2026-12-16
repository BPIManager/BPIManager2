import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StepListProps {
  /** 1 から順に番号を振る手順 */
  steps: ReactNode[];
  className?: string;
}

/** 番号の丸を左に置いた手順の一覧 */
export default function StepList({ steps, className }: StepListProps) {
  return (
    <ol className={cn("flex flex-col gap-3", className)}>
      {steps.map((step, i) => (
        <li
          key={i}
          className="flex items-start gap-3 text-sm leading-relaxed text-bpim-text"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bpim-primary text-2xs font-bold text-bpim-bg shadow-sm shadow-bpim-primary/20">
            {i + 1}
          </span>
          <div className="min-w-0 pt-0.5">{step}</div>
        </li>
      ))}
    </ol>
  );
}
