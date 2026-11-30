import { useCallback, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Note } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import { noteScreenLane } from "@/lib/videoAnalysis/lanes/timeline";
import ChartView from "./ChartView";
import FilterChips from "./FilterChips";
import JudgeTable from "./JudgeTable";
import { DEFAULT_FILTER, isVisible, type ViewFilter } from "./filters";

type Props = { result: PlaybackResult };

/** 判定の一覧と譜面。表示する判定と、配置（プレー時・元の譜面）を切り替えられる */
export default function ResultBrowser({ result }: Props) {
  const { t } = useTranslation();
  const { chart, analysis, mapping } = result;
  const [filter, setFilter] = useState<ViewFilter>(DEFAULT_FILTER);
  const [played, setPlayed] = useState(true);
  const [focused, setFocused] = useState<number | null>(null);

  const rows = useMemo(
    () =>
      chart.notes
        .map((note) => ({ note, judged: analysis.judged.get(note.index)!, screenLane: noteScreenLane(note, mapping) }))
        .filter((r) => isVisible(r.judged, filter)),
    [chart, analysis, mapping, filter],
  );
  const laneOf = useCallback((note: Note) => (played ? noteScreenLane(note, mapping) : note.lane), [played, mapping]);
  const visible = useCallback((j: JudgedNote) => isVisible(j, filter), [filter]);

  const focus = (index: number) => {
    setFocused(index);
    document.getElementById(`note-${index}`)?.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips value={filter} onChange={setFilter} />
        <div className="flex items-center gap-2">
          <Switch id="played-layout" checked={played} onCheckedChange={setPlayed} />
          <Label htmlFor="played-layout" className="text-xs">
            {t("videoAnalysis.browser.played")}
          </Label>
        </div>
      </div>
      <p className="text-xs text-bpim-muted">{t("videoAnalysis.browser.legend")}</p>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <JudgeTable rows={rows} played={played} onFocus={focus} />
        <ChartView chart={chart} judged={analysis.judged} laneOf={laneOf} visible={visible} focused={focused} />
      </div>
    </section>
  );
}
