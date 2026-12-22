import { analyzeChart, chartFeatures, summarizeChart, type ChartFeature, type ElementSummary } from "@bpim/chart-detect";
import { parseChart, type Difficulty } from "@bpim/textage";
import { textagePagePath } from "@/utils/songs/links";
import type { PageResult } from "./pages";

/** 解析の結果か、解析できなかった理由 */
export type Analyzed = { summary: ElementSummary[]; features: Record<ChartFeature, number> } | { reason: string };

/** 1 譜面を読んで解析する。ノーツ数が楽曲マスタと合わない譜面は、別の譜面を読んでいるおそれがあるので解析しない */
export async function analyzeSong(song: { textage: string; difficulty: string; notes: number }, load: (page: string) => Promise<PageResult>): Promise<Analyzed> {
  const page = textagePagePath(song.textage);
  if (!page) return { reason: "textage の URL がない" };
  const loaded = await load(page);
  if ("reason" in loaded) return loaded;
  const chart = parseChart(loaded.html, song.difficulty as Difficulty);
  if (chart.notes.length !== song.notes) return { reason: `ノーツ数が違う（マスタ ${song.notes}・textage ${chart.notes.length}）` };
  if (chart.notes.some((n) => !Number.isFinite(n.ms))) return { reason: "ノーツの時刻を計算できない" };
  return { summary: summarizeChart(analyzeChart(chart)), features: chartFeatures(chart) };
}
