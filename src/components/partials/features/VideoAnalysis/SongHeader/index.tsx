import { useState } from "react";
import { ExternalLink, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { Layout } from "@/types/videoAnalysis/layout";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { chartUrl } from "@/lib/videoAnalysis/chart/links";
import { cn } from "@/lib/utils";
import { DIFFICULTY_INITIAL, DIFFICULTY_TONE } from "@/constants/videoAnalysis/difficulty";
import ChartPicker from "../ChartPicker";

type Props = { result: PlaybackResult; layout: Layout; candidates: SongCandidate[]; judged: number | null; onChoose: (ref: ChartRef) => void };

const isDefault = (perm: number[]) => perm.every((c, i) => c === i + 1);

/** 曲名・譜面・配置と、textage へのリンク。曲・難易度は検索して選び直せる */
export default function SongHeader({ result, layout, candidates, judged, onChoose }: Props) {
  const { t, tFormat } = useTranslation();
  const [picking, setPicking] = useState(false);
  const { ref, chart, mapping } = result;
  const lanes = mapping.noteLanes ? t("videoAnalysis.song.shifting") : isDefault(mapping.perm) ? t("videoAnalysis.song.normal") : tFormat("videoAnalysis.song.random", { perm: mapping.perm.join("") });
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("rounded-sm border px-1.5 py-0.5 text-xs font-bold", DIFFICULTY_TONE[ref.difficulty])}>
          SP{DIFFICULTY_INITIAL[ref.difficulty]} ☆{ref.level}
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
        <Button variant="outline" size="sm" onClick={() => setPicking((v) => !v)} aria-expanded={picking}>
          <ListMusic aria-hidden />
          {t("videoAnalysis.song.change")}
        </Button>
      </div>
      {picking && (
        <ChartPicker
          candidates={candidates}
          current={ref}
          judged={judged}
          onChoose={(r) => {
            setPicking(false);
            onChoose(r);
          }}
        />
      )}
    </section>
  );
}
