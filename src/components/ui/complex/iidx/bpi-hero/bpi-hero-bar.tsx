import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";

export interface BpiHeroBarProps {
  ref?: Ref<HTMLDivElement>;
  /** 上に張り付いているか。張り付いたら、隠れた総合BPIを左に出す */
  stuck: boolean;
  label: string;
  bpi?: number;
  children: ReactNode;
}

/** 本文の一番上の帯。スクロールすると画面の上に張り付く */
export default function BpiHeroBar({
  ref,
  stuck,
  label,
  bpi,
  children,
}: BpiHeroBarProps) {
  return (
    <div
      ref={ref}
      className={cn(
        "sticky top-0 z-20 bg-bpim-bg",
        stuck ? "border-b border-bpim-border" : "rounded-t-3xl",
      )}
    >
      <div className="mx-auto flex min-h-14 w-full max-w-480 items-center gap-3 px-3 py-2 md:px-8 lg:px-16">
        {stuck && bpi !== undefined && (
          <span className="flex shrink-0 animate-[bpimRiseIn_0.65s_var(--ease-spring)_backwards] flex-col motion-reduce:animate-none md:flex-row md:items-baseline md:gap-2">
            <span className="text-2xs leading-tight font-bold whitespace-nowrap text-bpim-muted md:text-xs">
              {label}
            </span>
            <span className="font-num text-xl leading-tight font-extrabold text-(--bpi-hero)">
              <RollingNumber value={bpi.toFixed(2)} />
            </span>
          </span>
        )}
        {children}
      </div>
    </div>
  );
}
