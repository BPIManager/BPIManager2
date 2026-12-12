import type { ReactNode } from "react";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import PlayOptionBars from "@/components/partials/common/Songs/PlayOptionBars";
import { cn } from "@/lib/utils";
import type { PlayOption, PlayOptionsBySide, PlaySideKey } from "@/types/songs/playOptions";
import type { SongElement } from "@/types/songs/songElements";
import type { PredictedScore } from "@/types/songs/tendency";
import type { PredictedScoreResponse } from "@/types/stats/elementTendency";
import { sharePercent } from "@/utils/songs/chartElements";
import { formatGap } from "@/utils/stats/elementTendency";

function Section({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-bold text-bpim-text">{title}</h3>
        {actions}
      </div>
      {children}
    </section>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="text-xs text-bpim-muted">{children}</p>;

function Value({ label, sub, className, children }: { label: string; sub?: string; className?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-bpim-muted">{label}</span>
      <span className={cn("font-mono text-lg font-black text-bpim-text", className)}>{children}</span>
      {sub && <span className="text-xs text-bpim-muted">{sub}</span>}
    </div>
  );
}

function Prediction({ predicted, exScore }: { predicted: PredictedScore; exScore: number | null }) {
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
        同じ譜面傾向の曲から予測した、到達可能なスコア範囲は{predicted.low}〜{predicted.high}です（確度70%）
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
  /** オプションごとの当たり確率。当たり譜面を作っていない譜面は null */
  playOptions?: PlayOptionsBySide | null;
  /** オプションに高評価を付ける・取り消す。ログインしていなければ渡さない */
  onVoteOption?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** オプションを押したとき（そのオプションで出る当たり譜面を開く） */
  onSelectOption?: (option: PlayOption) => void;
  /** 要素を押したとき */
  onOpen?: (element: SongElement) => void;
}

/** 予想スコアと、譜面の要素の傾向 */
function SongTendencyView({ songId, level, elements, prediction, ownerName, exScore, playOptions, onVoteOption, onSelectOption, onOpen }: SongTendencyViewProps) {
  return (
    <div className="flex flex-col gap-6">
      {(prediction?.predicted || prediction?.needsMoreScores) && (
        <Section title={ownerName ? `${ownerName}さんの予想スコア` : "予想スコア"}>
          {prediction.predicted ? <Prediction predicted={prediction.predicted} exScore={exScore} /> : <Note>☆{level}のスコアが20曲以上になると、予想スコアが出ます</Note>}
        </Section>
      )}
      {playOptions && (
        <Section title="推奨オプション（β）" actions={<PlaySideToggle className="ml-auto" />}>
          <PlayOptionBars options={playOptions} onVote={onVoteOption} onSelect={onSelectOption} />
        </Section>
      )}
      <Section title="譜面の要素">
        {elements.some((e) => sharePercent(e.share) > 0) && <Note>各要素をタップすると、その要素が強い譜面の該当箇所を確認できます</Note>}
        {elements.length === 0 ? <Note>この譜面はまだ解析していません</Note> : <ElementBars elements={elements} songId={songId} onOpen={onOpen} />}
      </Section>
    </div>
  );
}

export default SongTendencyView;
