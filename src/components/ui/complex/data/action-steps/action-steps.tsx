import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActionStep {
  title: ReactNode;
  text: ReactNode;
  /** 済んだら、番号の代わりに印を出す */
  done?: boolean;
  /** 説明の下に置く操作 */
  action?: ReactNode;
}

/** その場で操作しながら進める手順。読むだけの手順は StepList を使う */
export default function ActionSteps({ steps }: { steps: ActionStep[] }) {
  return (
    <ol className="flex flex-col gap-6">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-3">
          <span
            className={cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-bpim-bg",
              step.done ? "bg-bpim-success" : "bg-bpim-primary",
            )}
          >
            {step.done ? (
              <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
            ) : (
              i + 1
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div>
              <p className="text-sm leading-6 font-bold">{step.title}</p>
              <p className="text-xs leading-relaxed text-pretty text-bpim-muted">
                {step.text}
              </p>
            </div>
            {step.action}
          </div>
        </li>
      ))}
    </ol>
  );
}
