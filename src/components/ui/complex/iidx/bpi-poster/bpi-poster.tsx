import type { ReactNode } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import RollingNumber from "@/components/ui/complex/data/rolling-number/rolling-number";
import BpiTrail, {
  type BpiTrailPoint,
} from "@/components/ui/complex/media/bpi-trail/bpi-trail";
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
  /** ゲージの下に置く 1 行 */
  footer?: ReactNode;
  stale?: boolean;
  /** 地に描く総合BPIの推移（古い順） */
  trail?: BpiTrailPoint[];
}

/** 総合BPIを主役にした、テーマの色で塗る面。ゲージは BPI 0〜100で、濃い部分が prevBpi からの伸び */
export default function BpiPoster({
  label,
  bpi,
  prevBpi,
  actions,
  aside,
  footer,
  stale,
  trail,
}: BpiPosterProps) {
  return (
    <DashCard
      variant="poster"
      stale={stale}
      className="relative isolate overflow-hidden"
    >
      {trail && <BpiTrail points={trail} />}
      <div className="@container flex h-full flex-col justify-between gap-3">
        <div className="flex min-h-7 items-center justify-between gap-2">
          <h2 className="text-sm font-black">{label}</h2>
          {actions && <div className="flex items-center gap-1">{actions}</div>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="-my-[0.1em] font-num text-[clamp(3rem,23cqi,4.75rem)] md:text-6xl leading-none font-extrabold tracking-tight">
            <RollingNumber value={bpi.toFixed(2)} />
          </span>
          {aside && <div className="flex flex-col gap-1.5">{aside}</div>}
        </div>
        <div className="flex flex-col gap-1">
          <SegmentGauge
            value={bpi / 100}
            from={prevBpi === undefined ? undefined : prevBpi / 100}
          />
          <div
            aria-hidden
            className="grid grid-cols-[1fr_auto_1fr] text-2xs font-bold *:last:text-right"
          >
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>
        {footer}
      </div>
    </DashCard>
  );
}
