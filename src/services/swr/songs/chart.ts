import { analyzeChart, rankMeasures, summarizeChart, type ChartAnalysis, type ElementId, type ElementSummary } from "@bpim/chart-detect";
import { decodeSjis, parseChart, type Chart, type Difficulty } from "@bpim/textage";

export interface ChartElements {
  analysis: ChartAnalysis;
  /** 要素 → 小節ごとの順位（0〜100） */
  ranks: Record<ElementId, number[]>;
  summary: ElementSummary[];
}

export interface SongChart {
  chart: Chart;
  /** 要素の解析結果。ノーツの時刻を計算できない譜面は null */
  elements: ChartElements | null;
}

/** textage の譜面ページを読み、要素を解析する。textage は CORS を許可していないので、同じオリジンの中継から取る */
export async function fetchSongChart([, page, difficulty]: readonly [string, string, string]): Promise<SongChart> {
  const res = await fetch(`/textage/score/${page}`);
  if (!res.ok) throw Object.assign(new Error("譜面を読み込めませんでした"), { status: res.status });
  const chart = parseChart(decodeSjis(await res.arrayBuffer()), difficulty as Difficulty);
  if (chart.notes.some((n) => !Number.isFinite(n.ms))) return { chart, elements: null };
  const analysis = analyzeChart(chart);
  return { chart, elements: { analysis, ranks: rankMeasures(analysis), summary: summarizeChart(analysis) } };
}
