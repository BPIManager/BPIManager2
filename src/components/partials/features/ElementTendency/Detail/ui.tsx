import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ChevronDown, ChevronRight, Dumbbell, Target } from "lucide-react";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import { Button } from "@/components/ui/button";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";
import { RankText, VerdictBadge } from "../parts";
import DashCard from "@/components/ui/complex/dash-card";

/** 練習曲の一覧と、目標への追加 */
export function SongListActions({ needsMoreScores, onPractice, onImport }: { needsMoreScores: boolean; onPractice: () => void; onImport?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {needsMoreScores && <p className="mr-auto text-xs text-bpim-muted">☆12のスコアが20曲以上になると、予想スコアが出ます</p>}
      <Button size="sm" variant="outline" className="border-bpim-border font-bold" onClick={onPractice}>
        <Dumbbell className="h-4 w-4" aria-hidden="true" />
        練習曲一覧
      </Button>
      {onImport && (
        <Button size="sm" className="font-bold" onClick={onImport}>
          <Target className="h-4 w-4" aria-hidden="true" />
          目標に追加
        </Button>
      )}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-xs text-bpim-muted">{label}</span>
      <span className="flex items-center gap-1.5 text-base font-bold text-bpim-text">{children}</span>
    </div>
  );
}

/** 押すと詳しく見られる値 */
function StatButton({ onClick, ...stat }: { label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between gap-2 rounded-lg bg-bpim-surface-2 px-3 py-2 text-left transition-colors hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-bpim-primary"
    >
      <Stat {...stat} />
      <ChevronRight className="h-4 w-4 shrink-0 text-bpim-muted" aria-hidden="true" />
    </button>
  );
}

interface TendencyDetailViewProps {
  data: ElementTendencyResponse;
  element: ElementId;
  onRanking: () => void;
  onContribution: () => void;
  onPick: () => void;
}

function TendencyDetailView({ data, element, onRanking, onContribution, onPick }: TendencyDetailViewProps) {
  const tendency = data.elements.find((e) => e.element === element);
  if (!tendency) return null;
  const { totalBpi, rank, total, verdict, playedCount, songCount } = tendency;
  return (
    <DashCard as="section" className="@container p-0">
      <div className="flex flex-col @3xl:flex-row @3xl:items-stretch">
        <button
          type="button"
          onClick={onPick}
          aria-haspopup="dialog"
          className="element-preview-host flex items-center gap-4 rounded-t-2xl p-4 text-left transition-colors hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary @3xl:rounded-l-2xl @3xl:rounded-tr-none"
        >
          <ElementPreview element={element} className="h-20" />
          <div className="flex flex-col items-start gap-1.5">
            <span className="flex items-center gap-1 text-base font-bold text-bpim-text">
              {ELEMENT_LABELS[element]}
              <ChevronDown className="h-4 w-4 text-bpim-muted" aria-hidden="true" />
            </span>
            <VerdictBadge verdict={verdict} />
          </div>
        </button>
        <div className="grid flex-1 grid-cols-2 items-center gap-4 border-t border-bpim-border p-4 @3xl:grid-cols-3 @3xl:border-t-0 @3xl:border-l @3xl:px-6">
          {playedCount === 0 ? (
            <Stat label="eBPI">-</Stat>
          ) : (
            <StatButton label="eBPI" onClick={onContribution}>
              <span className="font-mono">{totalBpi.toFixed(2)}</span>
            </StatButton>
          )}
          {rank === null ? (
            <Stat label="順位">-</Stat>
          ) : (
            <StatButton label="順位" onClick={onRanking}>
              <RankText rank={rank} total={total} />
            </StatButton>
          )}
          <div className="px-3">
            <Stat label="プレー済み">
              {playedCount}/{songCount}曲
            </Stat>
          </div>
        </div>
      </div>
    </DashCard>
  );
}

export default TendencyDetailView;
