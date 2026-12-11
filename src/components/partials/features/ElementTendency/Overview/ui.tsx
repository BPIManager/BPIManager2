import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ELEMENT_DESCRIPTIONS } from "@/constants/iidx/songElements";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { ElementTendency, ElementTendencyResponse } from "@/types/stats/elementTendency";
import { sortTendencies, tendencyHref } from "@/utils/stats/elementTendency";
import { GapBar, RankText, VerdictBadge } from "../parts";

export function VersionSelect({ version, onChange }: { version: string; onChange: (v: string) => void }) {
  return (
    <Select value={version} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full border-bpim-border bg-bpim-bg text-bpim-text sm:w-60" aria-label="バージョン">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="border-bpim-border bg-bpim-bg text-bpim-text">
        {versionsNonDisabledCollection.map((v) => (
          <SelectItem key={v.value} value={v.value}>
            {v.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** 棒の端にあたる差の下限。差が小さい人の棒が大げさに伸びないようにする */
const MIN_GAP_SCALE = 30;

function ElementRow({ tendency, max, href }: { tendency: ElementTendency; max: number; href: string }) {
  const { element, scoreGap, verdict, totalBpi, rank, total, songCount, playedCount } = tendency;
  return (
    <li>
      <Link
        href={href}
        className="grid grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary @2xl:grid-cols-[minmax(0,1fr)_minmax(10rem,16rem)_9rem_1rem]"
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-bpim-text">{ELEMENT_LABELS[element]}</span>
            <VerdictBadge verdict={verdict} />
            <span className="text-xs text-bpim-muted">
              {playedCount}/{songCount}曲
            </span>
          </div>
          <p className="hidden truncate text-xs text-bpim-muted @2xl:block">{ELEMENT_DESCRIPTIONS[element]}</p>
        </div>
        <div className="order-last col-span-3 @2xl:order-none @2xl:col-span-1">
          <GapBar gap={scoreGap} verdict={verdict} max={max} />
        </div>
        <div className="flex flex-col items-end">
          <p className="text-sm">
            <span className="text-xs text-bpim-muted">BPI </span>
            <span className="font-mono font-bold text-bpim-text">{playedCount > 0 ? totalBpi.toFixed(2) : "-"}</span>
          </p>
          <p className="text-sm">
            <RankText rank={rank} total={total} />
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-bpim-muted" aria-hidden="true" />
      </Link>
    </li>
  );
}

function TendencyOverviewView({ data, userId }: { data: ElementTendencyResponse; userId: string }) {
  const { overall, elements, usesPreviousVersion } = data;
  const rows = sortTendencies(elements);
  const max = Math.max(MIN_GAP_SCALE, ...rows.map((e) => Math.abs(e.scoreGap ?? 0)));
  return (
    <div className="flex flex-col gap-4">
      <section className="flex items-end justify-between gap-4 rounded-xl border border-bpim-border bg-bpim-surface p-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs text-bpim-muted">☆12の総合BPI</p>
          <p className="font-mono text-2xl font-black text-bpim-text">{overall.totalBpi.toFixed(2)}</p>
        </div>
        <p className="text-sm">
          <RankText rank={overall.rank} total={overall.total} />
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <p className="text-xs leading-relaxed text-bpim-muted">
          棒は、その傾向の曲のスコアが、実力から見込まれる点数と平均で何点違うかです。はっきり差があるものに「得意」「苦手」を付けています。
          {usesPreviousVersion && "前作のスコアのほうが高い曲は、前作のスコアで比べています。"}
        </p>
        <ul className="flex flex-col divide-y divide-bpim-border overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface">
          {rows.map((e) => (
            <ElementRow key={e.element} tendency={e} max={max} href={tendencyHref(userId, data.version, e.element)} />
          ))}
        </ul>
        {overall.rank === null && <p className="text-xs text-bpim-muted">順位は最新のバージョンだけで出しています。</p>}
      </section>
    </div>
  );
}

export default TendencyOverviewView;
