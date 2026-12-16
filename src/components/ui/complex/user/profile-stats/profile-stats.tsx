import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ProfileStat {
  key: string;
  label: string;
  value: ReactNode;
}

export interface ProfileStatsProps {
  /** 一番左に大きく見せる値（総合BPIなど） */
  main: ProfileStat;
  stats: ProfileStat[];
  /** 最下段（バージョン別履歴・最終更新など） */
  footer?: ReactNode;
  className?: string;
}

/** ユーザーの成績を横に並べたカード。main を左端に大きく置き、残りを等幅で続ける */
export default function ProfileStats({
  main,
  stats,
  footer,
  className,
}: ProfileStatsProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface",
        className,
      )}
    >
      {/* 右端・下端の区切り線は -mr-px -mb-px で枠の外へ逃がし、折り返し位置に関わらず内側の線だけを残す */}
      <div className="overflow-hidden">
        <dl className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="col-span-2 sm:col-span-3 flex min-w-0 flex-col gap-1 border-r border-b border-bpim-border px-4 py-3 lg:col-span-1">
            <dt className="text-xs text-bpim-muted">{main.label}</dt>
            <dd className="flex items-center gap-2 font-mono text-3xl font-black text-bpim-primary">
              {main.value}
            </dd>
          </div>
          {stats.map((s) => (
            <div
              key={s.key}
              className="flex min-w-0 flex-col gap-1 border-r border-b border-bpim-border px-4 py-3"
            >
              <dt className="text-xs text-bpim-muted">{s.label}</dt>
              <dd className="flex min-h-7 flex-1 flex-wrap items-center gap-2 text-sm font-bold text-bpim-text">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {footer && <div className="border-t border-bpim-border">{footer}</div>}
    </section>
  );
}
