import type { ReactNode } from "react";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import { cn } from "@/lib/utils";
import type { SongElement } from "@/types/songs/songElements";
import type { PredictedScore } from "@/types/songs/tendency";
import type { PredictedScoreResponse } from "@/types/stats/elementTendency";
import { formatGap } from "@/utils/stats/elementTendency";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-bold text-bpim-text">{title}</h3>
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="text-xs text-bpim-muted">{children}</p>;

function Value({ label, sub, className, children }: { label: string; sub?: string; className?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-bpim-muted">{label}</span>
      <span className={cn("font-mono text-lg font-black text-bpim-text", className)}>{children}</span>
      {sub && <span className="text-xs text-bpim-muted">{sub}</span>}
    </div>
  );
}

function Prediction({ predicted, exScore, level }: { predicted: PredictedScore; exScore: number | null; level: number }) {
  const gap = exScore === null ? null : predicted.exScore - exScore;
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-bpim-border bg-bpim-surface px-4 py-3">
      <div className="grid grid-cols-3 gap-3">
        <Value label="予想" sub={predicted.bpi === null ? undefined : `BPI ${predicted.bpi.toFixed(2)}`}>
          {predicted.exScore}
        </Value>
        <Value label="現在">{exScore ?? "-"}</Value>
        <Value label="伸びしろ" className={gap !== null && gap > 0 ? "text-bpim-primary" : "text-bpim-muted"}>
          {gap === null ? "-" : formatGap(gap)}
        </Value>
      </div>
      <p className="text-xs leading-relaxed text-bpim-muted">
        ☆{level}のスコアと譜面の傾向から計算したEXスコアです。{predicted.low}〜{predicted.high}には、7割ほどの曲が入ります
      </p>
    </div>
  );
}

interface SongTendencyViewProps {
  songId: number;
  level: number;
  elements: SongElement[];
  prediction?: PredictedScoreResponse;
  /** 自分以外の予想を出しているときの、その人の名前 */
  ownerName?: string;
  exScore: number | null;
  /** 要素を押したとき */
  onOpen?: (element: SongElement) => void;
}

/** 予想スコアと、譜面の要素の傾向 */
function SongTendencyView({ songId, level, elements, prediction, ownerName, exScore, onOpen }: SongTendencyViewProps) {
  return (
    <div className="flex flex-col gap-6">
      {(prediction?.predicted || prediction?.needsMoreScores) && (
        <Section title={ownerName ? `${ownerName}さんの予想スコア` : "予想スコア"}>
          {prediction.predicted ? <Prediction predicted={prediction.predicted} exScore={exScore} level={level} /> : <Empty>☆{level}のスコアが20曲以上になると、予想スコアが出ます</Empty>}
        </Section>
      )}
      <Section title="譜面の要素">{elements.length === 0 ? <Empty>この譜面はまだ解析していません</Empty> : <ElementBars elements={elements} songId={songId} onOpen={onOpen} />}</Section>
    </div>
  );
}

export default SongTendencyView;
