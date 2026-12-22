import { analyzeChart, LANE_ORDER_ELEMENTS, rankMeasures, type ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import type { Analysis } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { LaneMapping } from "@/types/videoAnalysis/lanes";
import type { ElementTally, Highlight, Tally } from "@/types/videoAnalysis/summary";
import { addNote, emptyTally, exRate } from "./tally";
import { groupBy } from "@/utils/common/groupBy";

/** これより少ないノーツ数の要素は参考値とし、偏りのまとめに出さない */
export const MIN_ELEMENT_NOTES = 30;
/** まとめに出すのに要る、全体との EX スコア率の差と、全体並みより多く落とした点 */
const MIN_RATE_GAP = 0.03;
const MIN_EXCESS_POINTS = 5;
const MAX_ELEMENT_HIGHLIGHTS = 2;
/** 要素を出すのに要る、その要素がある小節の割合 */
export const MIN_ELEMENT_SPREAD = 0.3;
/** ノーツに印が無い要素は、順位がこれ以上の小節のノーツを数える（物量は ☆12 の上位 30%） */
const MEASURE_ELEMENT_RANKS: Partial<Record<ElementId, number>> = { density: 70, soflan: 1 };

type LaneArrangement = Pick<LaneMapping, "perm" | "noteLanes">;

/**
 * S-RANDOM などで配置が曲の途中で変わるときは、ノーツと CN を流れてきたレーンに並べ替えた譜面。
 * それ以外は元の譜面。レーンが分からないノーツは、同じ位置の空いた鍵盤に置く
 */
export function playedChart(chart: Chart, { noteLanes }: LaneArrangement): Chart {
  if (!noteLanes) return chart;
  const lanes = new Map<number, number>();
  for (const group of groupBy(chart.notes, (n) => n.abs).values()) {
    const used = new Set(group.map((n) => noteLanes[n.index - 1]));
    for (const n of group) {
      let lane = noteLanes[n.index - 1] ?? null;
      if (lane === null) {
        lane = n.lane === 0 ? 0 : ([n.lane, 1, 2, 3, 4, 5, 6, 7].find((l) => !used.has(l)) ?? n.lane);
        used.add(lane);
      }
      lanes.set(n.index, lane);
    }
  }
  const byPlace = new Map(chart.notes.map((n) => [`${n.lane}:${n.abs}`, lanes.get(n.index)!]));
  return {
    ...chart,
    notes: chart.notes.map((n) => ({ ...n, lane: lanes.get(n.index)! })).sort((a, b) => a.abs - b.abs || a.lane - b.lane),
    holds: chart.holds.map((h) => ({ ...h, lane: byPlace.get(`${h.lane}:${h.start.abs}`) ?? h.lane })),
  };
}

/** 正規と MIRROR は、鍵盤の並びの形（階段など）が譜面どおり */
export function keepsLaneOrder(m: LaneArrangement): boolean {
  if (m.noteLanes) return false;
  return m.perm.every((lane, i) => lane === i + 1) || m.perm.every((lane, i) => lane === 7 - i);
}

/** 要素ごとのノーツ。曲の一部にしか出ない要素は含めない */
export function elementNotes(chart: Chart, m: LaneArrangement): { element: ElementId; notes: Note[] }[] {
  // 並べ替えた譜面は実際の並びなので、階段なども数えられる
  const layoutKept = m.noteLanes !== null || keepsLaneOrder(m);
  const detected = analyzeChart(playedChart(chart, m));
  const ranks = rankMeasures(detected);
  const byIndex = new Map(chart.notes.map((n) => [n.index, n]));
  const measureCount = new Set(chart.notes.map((n) => n.measure)).size;
  return SONG_ELEMENTS.flatMap((element) => {
    if (!layoutKept && LANE_ORDER_ELEMENTS.has(element)) return [];
    const minRank = MEASURE_ELEMENT_RANKS[element];
    let notes: Note[];
    if (minRank === undefined) notes = (detected.notes[element] ?? []).flatMap((i) => byIndex.get(i) ?? []);
    else {
      const measures = new Set(detected.measures.filter((_, i) => ranks[element][i]! >= minRank));
      notes = chart.notes.filter((n) => measures.has(n.measure));
    }
    const spread = new Set(notes.map((n) => n.measure)).size / measureCount;
    return spread >= MIN_ELEMENT_SPREAD ? [{ element, notes }] : [];
  });
}

/** 主な要素（参考値でないもののうち、ノーツの多い順に max 個） */
export function mainElements(chart: Chart, m: LaneArrangement, max = 4) {
  return elementNotes(chart, m)
    .filter((x) => x.notes.length >= MIN_ELEMENT_NOTES)
    .sort((a, b) => b.notes.length - a.notes.length)
    .slice(0, max);
}

export function tallyElements(chart: Chart, a: Analysis, m: LaneArrangement): ElementTally[] {
  return elementNotes(chart, m).map(({ element, notes }) => {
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
