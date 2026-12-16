import { useId } from "react";
import Link from "next/link";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { ChevronRight } from "lucide-react";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import type { ElementTendency, ElementTendencyResponse } from "@/types/stats/elementTendency";
import { sortTendencies, tendencyHref } from "@/utils/stats/elementTendency";
import { cn } from "@/lib/utils";
import { GapBar, RankText, VerdictBadge } from "../parts";
import DashCard from "@/components/ui/complex/dash-card";

export function VersionSelect({ version, onChange }: { version: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 sm:w-60">
      <label htmlFor={id} className="text-2xs font-bold tracking-widest text-bpim-muted uppercase">
        Version
      </label>
      <Select value={version} onValueChange={onChange}>
        <SelectTrigger id={id} className="h-9 w-full border-bpim-border bg-bpim-bg text-bpim-text">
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
    </div>
  );
}

/** 棒の端にあたる BPI の差の下限。差が小さい人の棒が大げさに伸びないようにする */
const MIN_GAP_SCALE = 5;

const ROW_GRID = "grid grid-cols-[auto_minmax(0,1fr)_auto_1rem] items-center gap-x-4 px-4 @2xl:grid-cols-[auto_minmax(0,1fr)_minmax(10rem,18rem)_9rem_1rem]";

function ElementRow({ tendency, max, href }: { tendency: ElementTendency; max: number; href: string }) {
  const { element, bpiGap, verdict, totalBpi, rank, total, songCount, playedCount } = tendency;
  return (
    <li>
      <Link href={href} className={`element-preview-host ${ROW_GRID} gap-y-1 py-3 transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary`}>
        <ElementPreview element={element} className="row-span-2 @2xl:row-span-1" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-bpim-text">{ELEMENT_LABELS[element]}</span>
            <VerdictBadge verdict={verdict} />
          </div>
          <span className="text-xs text-bpim-muted">
            {playedCount}/{songCount}曲
          </span>
        </div>
        <div className="order-last col-span-3 @2xl:order-none @2xl:col-span-1">
          <GapBar gap={bpiGap} verdict={verdict} max={max} />
        </div>
        <div className="flex flex-col items-end">
          <p className="font-mono text-sm font-bold text-bpim-text">{playedCount > 0 ? totalBpi.toFixed(2) : "-"}</p>
          <p className="text-sm">
            <RankText rank={rank} total={total} />
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-bpim-muted" aria-hidden="true" />
      </Link>
    </li>
  );
}

function ListHeader({ className }: { className?: string }) {
  return (
    <div className={cn(ROW_GRID, "border-b border-bpim-border py-2 text-xs text-bpim-muted", className)}>
      <span className="col-span-2">傾向</span>
      <span className="hidden @2xl:block">☆12全体の平均BPIとの差</span>
      <span className="text-right">eBPI</span>
      <span />
    </div>
  );
}

/** 広い画面では、並び順の前半を左、後半を右の 2 列に分ける。狭い画面では 1 列につなげる */
function TendencyOverviewView({ data, userId }: { data: ElementTendencyResponse; userId: string }) {
  const rows = sortTendencies(data.elements);
  const max = Math.max(MIN_GAP_SCALE, ...rows.map((e) => Math.abs(e.bpiGap ?? 0)));
  const half = Math.ceil(rows.length / 2);
  return (
    <DashCard className="grid overflow-hidden p-0 @3xl/tendency:grid-cols-2 @3xl/tendency:divide-x @3xl/tendency:divide-bpim-border">
      {[rows.slice(0, half), rows.slice(half)].map((column, i) => (
        <div key={i} className="@container min-w-0">
          <ListHeader className={i === 1 ? "hidden @3xl/tendency:grid" : undefined} />
          <ul className={cn("flex flex-col divide-y divide-bpim-border", i === 1 && "border-t border-bpim-border @3xl/tendency:border-t-0")}>
            {column.map((e) => (
              <ElementRow key={e.element} tendency={e} max={max} href={tendencyHref(userId, data.version, e.element)} />
            ))}
          </ul>
        </div>
      ))}
    </DashCard>
  );
}

export default TendencyOverviewView;
