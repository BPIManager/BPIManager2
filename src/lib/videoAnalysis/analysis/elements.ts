import { analyzeChart, LANE_ORDER_ELEMENTS, NOTE_ELEMENTS, type ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { ElementTally, Highlight, Tally } from "@/types/videoAnalysis/summary";
import { addNote, emptyTally, exRate } from "./tally";

/** これより少ないノーツ数の要素は参考値とし、偏りのまとめに出さない */
export const MIN_ELEMENT_NOTES = 30;
/** まとめに出すのに要る、全体との EX スコア率の差と、全体並みより多く落とした点 */
const MIN_RATE_GAP = 0.03;
const MIN_EXCESS_POINTS = 5;
const MAX_ELEMENT_HIGHLIGHTS = 2;

/** 正規と MIRROR は、鍵盤の並びの形（階段など）が譜面どおり */
export function keepsLaneOrder(m: Pick<LaneMapping, "perm" | "noteLanes">): boolean {
  if (m.noteLanes) return false;
  return m.perm.every((lane, i) => lane === i + 1) || m.perm.every((lane, i) => lane === 7 - i);
}

/** 要素ごとのノーツ。該当するノーツが無い要素は含めない */
export function elementNotes(chart: Chart, layoutKept: boolean): { element: ElementId; notes: Note[] }[] {
  const found = analyzeChart(chart).notes;
  const byIndex = new Map(chart.notes.map((n) => [n.index, n]));
  return SONG_ELEMENTS.flatMap((element) => {
    if (!NOTE_ELEMENTS.includes(element) || (!layoutKept && LANE_ORDER_ELEMENTS.has(element))) return [];
    const notes = (found[element] ?? []).flatMap((i) => byIndex.get(i) ?? []);
    return notes.length ? [{ element, notes }] : [];
  });
}

/** 主な要素（参考値でないもののうち、ノーツの多い順に max 個） */
export function mainElements(chart: Chart, layoutKept: boolean, max = 4) {
  return elementNotes(chart, layoutKept)
    .filter((x) => x.notes.length >= MIN_ELEMENT_NOTES)
    .sort((a, b) => b.notes.length - a.notes.length)
    .slice(0, max);
}

export function tallyElements(chart: Chart, a: Analysis, layoutKept: boolean): ElementTally[] {
  return elementNotes(chart, layoutKept).map(({ element, notes }) => {
    const tally = emptyTally();
    for (const note of notes) addNote(tally, a, note);
    return { element, tally };
  });
}

/** 同じプレーの全体より EX スコア率が低い要素（差の大きい順） */
export function elementHighlights(elements: ElementTally[], total: Tally): Highlight[] {
  const overall = exRate(total);
  return elements
    .map(({ element, tally }) => ({ element, notes: tally.notes, rate: exRate(tally) }))
    .filter((x) => x.notes >= MIN_ELEMENT_NOTES && overall - x.rate >= MIN_RATE_GAP && (overall - x.rate) * 2 * x.notes >= MIN_EXCESS_POINTS)
    .sort((x, y) => x.rate - y.rate)
    .slice(0, MAX_ELEMENT_HIGHLIGHTS)
    .map(({ element, rate }) => ({ kind: "element", element, rate, overall }));
}
