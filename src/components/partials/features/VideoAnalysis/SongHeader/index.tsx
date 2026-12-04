import { useState } from "react";
import { ExternalLink, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { Layout } from "@/types/videoAnalysis/layout";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { chartUrl } from "@bpim/textage";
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
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-sm border px-1.5 py-0.5 text-xs font-bold", DIFFICULTY_TONE[ref.difficulty])}>
              SP{DIFFICULTY_INITIAL[ref.difficulty]} ☆{ref.level}
            </span>
            <span className="rounded-sm border border-bpim-border px-1.5 py-0.5 text-xs font-bold">{lanes}</span>
          </div>
          <h2 className="text-2xl font-black text-balance wrap-break-word xl:text-3xl">{chart.title}</h2>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-bpim-muted">
            <span>{chart.artist}</span>
            <span className="tabular-nums">BPM {chart.bpm}</span>
            <span className="tabular-nums">{tFormat("videoAnalysis.song.notes", { n: chart.notes.length })}</span>
            <span>{layout.detected ? t("videoAnalysis.song.layoutDetected") : t("videoAnalysis.song.layoutDefault")}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={chartUrl(ref, mapping.noteLanes ? null : mapping.perm)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-bpim-primary hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-bpim-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            {t("videoAnalysis.song.openTextage")}
          </a>
          <Button variant="outline" size="sm" onClick={() => setPicking((v) => !v)} aria-expanded={picking}>
            <ListMusic aria-hidden />
            {t("videoAnalysis.song.change")}
          </Button>
        </div>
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
