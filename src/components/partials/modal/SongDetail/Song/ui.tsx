import { useState, type ReactNode } from "react";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import PracticeSongRow from "@/components/partials/common/Songs/PracticeSongRow";
import SimilarSongRow from "@/components/partials/common/Songs/SimilarSongRow";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { cn } from "@/lib/utils";
import type { SongElement, SongPracticeGroup } from "@/types/songs/songElements";
import type { SimilarSongItem } from "@/types/songs/songInfo";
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

function Practice({ practice, level }: { practice: SongPracticeGroup[]; level: number }) {
  const choices = PRACTICE_LEVELS.filter((l) => l <= level).reverse();
  const [levels, setLevels] = useState<readonly number[]>(PRACTICE_LEVELS);
  const toggle = (level: number) => setLevels((prev) => (prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]));
  const groups = practice.map((g) => ({ ...g, songs: g.songs.filter((s) => levels.includes(s.difficultyLevel)) })).filter((g) => g.songs.length > 0);
  return (
    <>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="練習曲のレベル">
        {choices.map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={levels.includes(l)}
            onClick={() => toggle(l)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-bpim-primary",
              levels.includes(l) ? "border-bpim-primary/40 bg-bpim-primary/20 text-bpim-primary" : "border-bpim-border bg-bpim-overlay text-bpim-muted hover:border-bpim-primary/30",
            )}
          >
            ☆{l}
          </button>
        ))}
      </div>
      {groups.length === 0 ? (
        <Empty>{!choices.some((l) => levels.includes(l)) ? "レベルを選んでください" : "練習曲が見つかりませんでした"}</Empty>
      ) : (
        groups.map(({ element, songs }) => (
          <div key={element} className="flex flex-col gap-2">
            <h4 className="text-xs font-bold text-bpim-muted">{ELEMENT_LABELS[element]}</h4>
            <ul className="flex flex-col gap-2">
              {songs.map((s) => (
                <PracticeSongRow key={s.songId} song={s} element={element} />
              ))}
            </ul>
          </div>
        ))
      )}
    </>
  );
}

interface SongTabViewProps {
  songId: number;
  level: number;
  elements: SongElement[];
  similar: SimilarSongItem[];
  practice: SongPracticeGroup[];
  prediction?: PredictedScoreResponse;
  /** 自分以外の予想を出しているときの、その人の名前 */
  ownerName?: string;
  exScore: number | null;
}

function SongTabView({ songId, level, elements, similar, practice, prediction, ownerName, exScore }: SongTabViewProps) {
  return (
    <div className="flex flex-col gap-6 px-2 py-4">
      {(prediction?.predicted || prediction?.needsMoreScores) && (
        <Section title={ownerName ? `${ownerName}さんの予想スコア` : "予想スコア"}>
          {prediction.predicted ? <Prediction predicted={prediction.predicted} exScore={exScore} level={level} /> : <Empty>☆{level}のスコアが20曲以上になると、予想スコアが出ます</Empty>}
        </Section>
      )}

      <Section title="傾向">{elements.length === 0 ? <Empty>この譜面はまだ解析していません</Empty> : <ElementBars elements={elements} songId={songId} />}</Section>

      <Section title="類似楽曲">
        {similar.length === 0 ? (
          <Empty>類似楽曲が見つかりませんでした</Empty>
        ) : (
          <ul className="flex flex-col gap-2">
            {similar.map((s) => (
              <li key={s.songId}>
                <SimilarSongRow song={s} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="練習曲">
        <Practice practice={practice} level={level} />
      </Section>
    </div>
  );
}

export default SongTabView;
