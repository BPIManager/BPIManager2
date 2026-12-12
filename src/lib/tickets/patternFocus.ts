import {
  analyzeChart,
  type ChartAnalysis,
  CHART_ELEMENTS,
  NOTE_ELEMENTS,
  rankMeasures,
  STRONG,
  summarizeChart,
  type ChartInput,
  type ElementId,
  type ElementSummary,
} from "@bpim/chart-detect";

/** 当たり譜面で重視できる要素の数（譜面の主な要素の最大数） */
export const FOCUS_SLOTS = 3;

/** 重視する要素と、そのノーツの index（@bpim/textage の Note.index） */
export interface PatternFocus {
  element: ElementId;
  notes: number[];
  /** この要素の強さ（focusOrder）が、系統の違う要素でいちばん強いものをどれだけ上回るか */
  margin: number;
}

/** 鍵盤の並びで押しやすさが変わる要素。物量・ソフラン・ズレ・ディレイは並びを変えても楽にならない */
export const LAYOUT_ELEMENTS: readonly ElementId[] = ["chord", "gachi", "scratch", "scratchMix", "jack", "trill", "denim", "stairs", "doubleStairs", "charge"];

/**
 * 要素を重視した順位を先に出す、強さの差の下限。☆12 で AIR RAID LEG（約 60）や灼熱 Pt.2（約 39）は上回り、
 * 冥（約 8）や quaver♪（約 5）のように要素がまんべんなく強い譜面は下回る
 */
export const FOCUS_MARGIN = 15;

/** いちばん強い要素を重視した順位のほうが、譜面全体の順位よりスコアを出しやすいか */
export const prefersFocus = (f: Pick<PatternFocus, "element" | "margin">) => LAYOUT_ELEMENTS.includes(f.element) && f.margin >= FOCUS_MARGIN;

/** 強さの差を比べるときに同じものとみなす要素（同じ所に重なって出る） */
const FAMILY: Partial<Record<ElementId, ElementId>> = { scratchMix: "scratch", denim: "trill", doubleStairs: "stairs", gachi: "chord" };
const family = (e: ElementId) => FAMILY[e] ?? e;

/** 主な要素の並び順。@bpim/chart-detect が主な要素を選ぶときの順（位置 + 強い小節の割合 × 30）に合わせる */
export const focusOrder = (s: Pick<ElementSummary, "average" | "strength" | "share">) => (s.average + s.strength) / 2 + s.share * 30;
const order = focusOrder;

/**
 * 当たり譜面で重視できる要素を、強い順に最大 FOCUS_SLOTS 個。先頭がいちばん強い要素（既定）。
 * 主な要素がない譜面は、ピークを除く要素のうちいちばん強いもの 1 つにする
 */
export function patternFocuses(chart: ChartInput): PatternFocus[] {
  const analysis = analyzeChart(chart);
  const summary = summarizeChart(analysis);
  const main = summary.filter((s) => s.main);
  const pool = main.length > 0 ? main : summary.filter((s) => CHART_ELEMENTS.includes(s.element) && s.element !== "peak" && s.strength > 0);
  const picked = pool.sort((a, b) => order(b) - order(a)).slice(0, main.length > 0 ? FOCUS_SLOTS : 1);
  return picked.map((s) => ({ element: s.element, notes: focusNotes(chart, analysis, s.element), margin: marginOf(s, summary) }));
}

/** 要素の強さから、系統の違う要素（ピークを除く）でいちばん強いものの強さを引いた値 */
export function marginOf(target: ElementSummary, summary: readonly ElementSummary[]): number {
  const rivals = summary.filter((s) => s.element !== "peak" && family(s.element) !== family(target.element));
  return order(target) - Math.max(0, ...rivals.map(order));
}

/** 要素を重視するときに重く数えるノーツの index */
export function focusNotes(chart: ChartInput, analysis: ChartAnalysis, element: ElementId): number[] {
  if ((NOTE_ELEMENTS as readonly ElementId[]).includes(element)) return analysis.notes[element] ?? [];
  // 物量・ピーク・ソフランはノーツに印がないので、その要素が強い小節のノーツを使う
  const ranks = rankMeasures(analysis)[element];
  const strong = new Set(analysis.measures.filter((_, i) => ranks[i]! >= STRONG));
  return chart.notes.filter((n) => strong.has(n.measure)).map((n) => n.index);
}
