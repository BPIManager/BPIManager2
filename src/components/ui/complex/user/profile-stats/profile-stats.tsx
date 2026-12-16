import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ProfileStat {
  key: string;
  label: string;
  /** スマホで label の代わりに出す短い名前 */
  shortLabel?: string;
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

/**
 * ユーザーの成績を横に並べたカード。main を左端に大きく置き、残りを等幅で続ける。
 * スマホでは main を 1 行（名前は左、値は右）にし、残りの 3 つを 1 行に並べる
 */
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
        <dl className="-mr-px -mb-px grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="col-span-3 flex min-w-0 items-center justify-between gap-1 border-r border-b border-bpim-border px-4 py-3 sm:flex-col sm:items-start sm:justify-start lg:col-span-1">
            <dt className="text-xs text-bpim-muted">{main.label}</dt>
            <dd className="flex items-center gap-2 font-mono text-2xl font-black text-bpim-primary sm:text-3xl">
              {main.value}
            </dd>
          </div>
          {stats.map((s) => (
            <div
              key={s.key}
              className="flex min-w-0 flex-col gap-1 border-r border-b border-bpim-border px-3 py-3 sm:px-4"
            >
              <dt className="truncate text-xs text-bpim-muted">
                {s.shortLabel ? (
                  <>
                    <span className="sm:hidden">{s.shortLabel}</span>
                    <span className="max-sm:hidden">{s.label}</span>
                  </>
                ) : (
                  s.label
                )}
              </dt>
              <dd className="flex min-h-7 flex-1 flex-wrap items-center gap-1 text-sm font-bold text-bpim-text sm:gap-2">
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
