import Link from "next/link";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ChevronLeft, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ELEMENT_DESCRIPTIONS, LANE_ORDER_ELEMENTS, SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { cn } from "@/lib/utils";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";
import { formatGap, tendencyHref } from "@/utils/stats/elementTendency";
import { RankText, StatTile, VerdictBadge } from "../parts";

export function ElementNav({ userId, version, element }: { userId: string; version: string; element: ElementId }) {
  return (
    <div className="flex flex-col gap-3">
      <Link href={tendencyHref(userId, version)} className="flex w-fit items-center gap-1 text-xs text-bpim-muted transition-colors hover:text-bpim-text">
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        得意・苦手傾向
      </Link>
      <nav className="flex flex-wrap gap-1.5" aria-label="傾向">
        {SONG_ELEMENTS.map((e) => (
          <Link
            key={e}
            href={tendencyHref(userId, version, e)}
            aria-current={e === element ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
              e === element ? "border-bpim-primary/40 bg-bpim-primary/20 text-bpim-primary" : "border-bpim-border bg-bpim-overlay text-bpim-muted hover:border-bpim-primary/30",
            )}
          >
            {ELEMENT_LABELS[e]}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** 一覧の見かたと、目標への追加 */
export function SongListHeader({ hasPrediction, onImport }: { hasPrediction: boolean; onImport?: () => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs leading-relaxed text-bpim-muted">
        棒は、この要素が強い小節の割合です。この一覧でいちばん強い曲を端まで伸ばしています。
        {hasPrediction ? "予想は、☆12のスコアと譜面の傾向から計算したEXスコアです。" : "☆12のスコアが20曲以上になると、予想スコアが出ます。"}
      </p>
      {onImport && (
        <Button size="sm" className="shrink-0 font-bold" onClick={onImport}>
          <Target className="h-4 w-4" aria-hidden="true" />
          目標に追加
        </Button>
      )}
    </div>
  );
}

interface TendencyDetailViewProps {
  data: ElementTendencyResponse;
  element: ElementId;
}

function TendencyDetailView({ data, element }: TendencyDetailViewProps) {
  const tendency = data.elements.find((e) => e.element === element);
  if (!tendency) return null;
  const { totalBpi, rank, total, scoreGap, verdict, playedCount, songCount } = tendency;
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-xs leading-relaxed text-bpim-muted">
          {ELEMENT_DESCRIPTIONS[element]}
          {LANE_ORDER_ELEMENTS.includes(element) && "。正規譜面での配置なので、RANDOMを付けると形が変わります"}
        </p>
        <Link href={{ pathname: "/songs", query: { view: "practice", element } }} className="w-fit text-xs font-medium text-bpim-primary hover:underline">
          ☆10・11の練習曲を見る
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <StatTile label="総合BPI" sub={`☆12全体 ${data.overall.totalBpi.toFixed(2)}`}>
          <span className="font-mono font-black">{playedCount > 0 ? totalBpi.toFixed(2) : "-"}</span>
        </StatTile>
        <StatTile label="順位" sub={rank === null ? "最新のバージョンだけで出しています" : undefined}>
          <span>
            <RankText rank={rank} total={total} />
          </span>
        </StatTile>
        <StatTile label="実力との差">
          <span className="font-black">{scoreGap === null ? "-" : `${formatGap(scoreGap)}点`}</span>
          <VerdictBadge verdict={verdict} />
        </StatTile>
        <StatTile label="プレー済み">
          <span className="font-black">
            {playedCount}/{songCount}曲
          </span>
        </StatTile>
      </div>
    </>
  );
}

export default TendencyDetailView;
