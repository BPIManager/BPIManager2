import { useCallback, useEffect, useMemo, useState } from "react";
import { strongRuns, type ElementId } from "@bpim/chart-detect";
import type { Note } from "@bpim/textage";
import ChartView, { type ChartFocus, type MeasureFrame } from "@/components/partials/common/Charts/ChartView";
import { revealInChart } from "@/components/partials/common/Charts/ChartView/reveal";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ELEMENT_SLOTS } from "@/constants/theme/elementColors";
import type { ChartElements, SongChart } from "@/services/swr/songs/chart";
import ElementGraph from "./ElementGraph";
import { MainElements, SelectedSections } from "./ui";

interface ChartBrowserProps {
  data: SongChart;
  /** はじめに選んでおく要素 */
  element?: ElementId;
  /** はじめに見せる小節 */
  measure?: number;
}

/** 選んだ要素の枠の順番。外した枠は null にして、ほかの要素の色を変えない */
type Slots = (ElementId | null)[];

function initialSlots(elements: ChartElements | null, element?: ElementId): Slots {
  const main = (elements?.summary ?? []).filter((s) => s.main).sort((a, b) => b.average - a.average);
  const picked = element ? [element] : main.map((s) => s.element);
  return ELEMENT_SLOTS.map((_, i) => picked[i] ?? null);
}

/** 要素の強弱のグラフと譜面。グラフで選んだ要素の強い区間を、譜面の上で枠で囲む */
function ChartBrowser({ data: { chart, elements }, element, measure }: ChartBrowserProps) {
  const [slots, setSlots] = useState<Slots>(() => initialSlots(elements, element));
  const [marked, setMarked] = useState(true);
  const [focus, setFocus] = useState<ChartFocus | null>(measure ? { kind: "measure", id: measure, at: 0 } : null);

  useEffect(() => {
    if (measure) revealInChart("measure", measure);
  }, [measure]);

  const toggle = useCallback((e: ElementId) => {
    setSlots((prev) => {
      if (prev.includes(e)) return prev.map((x) => (x === e ? null : x));
      const free = prev.indexOf(null);
      const at = free >= 0 ? free : prev.length - 1;
      return prev.map((x, i) => (i === at ? e : x));
    });
  }, []);

  const show = useCallback((m: number) => {
    // at は同じ小節をもう一度押したときにも目立たせ直すためのもの
    setFocus({ kind: "measure", id: m, at: Date.now() });
    revealInChart("measure", m);
  }, []);

  const frames = useMemo(() => {
    if (!elements) return [];
    const { analysis, ranks } = elements;
    return slots.flatMap((e, slot): MeasureFrame[] =>
      e ? strongRuns(ranks[e]).map(({ from, to }) => ({ from: analysis.measures[from]!, to: analysis.measures[to]!, slot, className: ELEMENT_SLOTS[slot]!.stroke, dash: ELEMENT_SLOTS[slot]!.dash })) : [],
    );
  }, [elements, slots]);

  const counted = useMemo(() => slots.map((e) => new Set(e ? elements?.analysis.notes[e] : [])), [elements, slots]);
  const markOf = useCallback(
    (note: Note) => {
      const slot = marked ? counted.findIndex((s) => s.has(note.index)) : -1;
      return slot >= 0 ? { className: ELEMENT_SLOTS[slot]!.fill, fillOpacity: 0.75 } : null;
    },
    [marked, counted],
  );

  return (
    <div className="flex flex-col gap-4">
      {elements ? (
        <section className="flex flex-col gap-3 rounded-xl border border-bpim-border bg-bpim-surface p-4">
          <MainElements summary={elements.summary} />
          <ElementGraph elements={elements} slots={slots} onToggle={toggle} onMeasure={show} />
          <SelectedSections summary={elements.summary} slots={slots} onMeasure={show} />
        </section>
      ) : (
        <p className="rounded-xl border border-bpim-border bg-bpim-surface p-4 text-sm text-bpim-muted">BPM の情報を読み取れないため、この譜面の要素は解析できません</p>
      )}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-bpim-text">譜面</h3>
          {elements && (
            <div className="flex items-center gap-2">
              <Switch id="mark-notes" checked={marked} onCheckedChange={setMarked} />
              <Label htmlFor="mark-notes" className="text-xs">
                数えたノーツに印を付ける
              </Label>
            </div>
          )}
        </div>
        <ChartView chart={chart} markOf={markOf} frames={frames} focus={focus} />
      </section>
    </div>
  );
}

export default ChartBrowser;
