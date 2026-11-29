import { ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import type { Layout } from "@/types/videoAnalysis/layout";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { chartUrl } from "@/lib/videoAnalysis/chart/links";
import { cn } from "@/lib/utils";

type Props = { result: PlaybackResult; layout: Layout; candidates: SongCandidate[]; onChoose: (ref: ChartRef) => void };

const INITIAL: Record<Difficulty, string> = { BEGINNER: "B", NORMAL: "N", HYPER: "H", ANOTHER: "A", LEGGENDARIA: "L" };
const TONE: Record<Difficulty, string> = {
  BEGINNER: "border-green-400/30 bg-green-400/15 text-green-300",
  NORMAL: "border-blue-400/30 bg-blue-400/15 text-blue-300",
  HYPER: "border-yellow-400/30 bg-yellow-400/15 text-yellow-300",
  ANOTHER: "border-red-400/30 bg-red-400/15 text-red-300",
  LEGGENDARIA: "border-purple-400/30 bg-purple-400/15 text-purple-300",
};

const isDefault = (perm: number[]) => perm.every((c, i) => c === i + 1);

/** 曲名・譜面・配置と、textage へのリンク。曲の候補から選び直せる */
export default function SongHeader({ result, layout, candidates, onChoose }: Props) {
  const { t, tFormat } = useTranslation();
  const { ref, chart, mapping } = result;
  const lanes = mapping.noteLanes ? t("videoAnalysis.song.shifting") : isDefault(mapping.perm) ? t("videoAnalysis.song.normal") : tFormat("videoAnalysis.song.random", { perm: mapping.perm.join("") });
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-sm border px-1.5 py-0.5 text-xs font-bold", TONE[ref.difficulty])}>
          SP{INITIAL[ref.difficulty]} ☆{ref.level}
        </span>
        <span className="rounded-sm border border-bpim-border px-1.5 py-0.5 text-xs font-bold">{lanes}</span>
        <span className="text-xs text-bpim-muted">BPM {chart.bpm}</span>
        <span className="text-xs text-bpim-muted">{tFormat("videoAnalysis.song.notes", { n: chart.notes.length })}</span>
        <span className="text-xs text-bpim-muted">{layout.detected ? t("videoAnalysis.song.layoutDetected") : t("videoAnalysis.song.layoutDefault")}</span>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-black">{chart.title}</h2>
        <p className="text-xs text-bpim-muted">{chart.artist}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <a href={chartUrl(ref, mapping.noteLanes ? null : mapping.perm)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-bpim-primary hover:underline">
          {t("videoAnalysis.song.openTextage")}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
        {candidates.length > 1 && (
          <label className="flex items-center gap-2 text-xs text-bpim-muted">
            {t("videoAnalysis.song.wrongSong")}
            <select
              className="h-8 rounded-lg border border-bpim-border bg-bpim-bg px-2 text-xs text-bpim-text"
              value={ref.song.tag}
              onChange={(e) => {
                const c = candidates.find((x) => x.ref.song.tag === e.target.value);
                if (c) onChoose({ ...c.ref, difficulty: ref.difficulty, level: ref.level });
              }}
            >
              {candidates.map((c) => (
                <option key={c.ref.song.tag} value={c.ref.song.tag}>
                  {c.ref.song.title}（{Math.round(c.score * 100)}%）
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </section>
  );
}
