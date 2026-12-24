import type { ReactNode } from "react";

export interface ShineProps {
  /** true のとき、出た直後に一度だけ光が横切る */
  active: boolean;
  children: ReactNode;
}

/** 総合BPIの記録更新など、特別なときだけカードに光を走らせる入れ物 */
export default function Shine({ active, children }: ShineProps) {
  return (
    <div className="relative overflow-hidden rounded-xl">
      {children}
      {active && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-full animate-[bpimShine_1.1s_ease-in-out_0.5s] bg-linear-to-r from-transparent via-bpim-primary/30 to-transparent motion-reduce:hidden"
        />
      )}
    </div>
  );
}
