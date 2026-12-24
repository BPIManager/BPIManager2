import type { ReactNode } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import SegmentGauge from "@/components/ui/complex/data/segment-gauge/segment-gauge";

export interface BpiPosterProps {
  label: ReactNode;
  bpi: number;
  /** 前の総合BPI。渡すとゲージに伸びた分を出す */
  prevBpi?: number;
  /** 右上に置く操作 */
  actions?: ReactNode;
  /** 数値の横に置く項目（推定順位等） */
  aside?: ReactNode;
  /** ゲージの両端の意味 */
  scale: { min: string; max: string };
  /** ゲージの下に置く 1 行 */
  footer?: ReactNode;
  stale?: boolean;
}

/** 総合BPIを主役にした、テーマの色で塗る面。ゲージは BPI 0〜100（1 目盛り 2）で、濃い部分が prevBpi からの伸び */
export default function BpiPoster({
  label,
  bpi,
  prevBpi,
  actions,
  aside,
  scale,
  footer,
  stale,
}: BpiPosterProps) {
  return (
    <DashCard variant="poster" stale={stale}>
      <div className="@container flex flex-col gap-3">
        <div className="flex min-h-7 items-center justify-between gap-2">
          <h2 className="text-sm font-black">{label}</h2>
          {actions && <div className="flex items-center gap-1">{actions}</div>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="-my-[0.1em] -ml-1 font-num text-[clamp(3.5rem,27cqi,7rem)] leading-none font-extrabold tracking-tight">
            <RollingNumber value={bpi.toFixed(2)} />
          </span>
          {aside && <div className="flex flex-col gap-1.5">{aside}</div>}
        </div>
        <div className="flex flex-col gap-1">
          <SegmentGauge
            segments={50}
            value={bpi / 100}
            from={prevBpi === undefined ? undefined : prevBpi / 100}
          />
          <div className="grid grid-cols-[1fr_auto_1fr] text-2xs font-bold *:last:text-right">
            <span>{scale.min}</span>
            <span aria-hidden>50</span>
            <span>{scale.max}</span>
          </div>
        </div>
        {footer}
      </div>
    </DashCard>
  );
}
