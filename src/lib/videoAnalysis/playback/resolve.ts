import type { Chart, ChartRef } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { fetchChartPage, fetchLevels } from "@/lib/videoAnalysis/chart/fetch";
import { parseChart } from "@/lib/videoAnalysis/chart/parse";
import { analysisError } from "@/lib/videoAnalysis/errors";

const ORDER: Difficulty[] = ["ANOTHER", "HYPER", "LEGGENDARIA", "NORMAL", "BEGINNER"];

/** 難易度を変えて譜面を読む。この難易度の譜面が無ければ null */
function tryParse(html: string, difficulty: Difficulty): Chart | null {
  try {
    const c = parseChart(html, difficulty);
    return c.notes.length > 0 ? c : null;
  } catch {
    return null;
  }
}

/**
 * 候補の曲を上から順に、譜面のノーツ数が判定済みのノーツ数と一致するものを探す。
 * OCR した難易度を先に試し、合わなければほかの難易度も試す（札の読み違いに備える）
 * @param judged 判定表の最終値から求めた判定済みノーツ数
 */
export async function resolveChart(candidates: SongCandidate[], judged: number): Promise<{ ref: ChartRef; chart: Chart } | null> {
  const table = await fetchLevels().catch(() => null);
  for (const { ref } of candidates) {
    const html = await fetchChartPage(ref.song);
    const levels = table?.get(ref.song.tag);
    const order = [ref.difficulty, ...ORDER.filter((d) => d !== ref.difficulty)].filter((d) => !levels || levels[d]);
    for (const difficulty of order) {
      const chart = tryParse(html, difficulty);
      // レベルは OCR より確かな textage のレベル表から取る
      if (chart && chart.notes.length === judged) return { ref: { ...ref, difficulty, level: levels?.[difficulty] ?? ref.level }, chart };
    }
  }
  return null;
}

/** 指定した譜面を読む（候補から手で選び直したとき） */
export async function loadChart(ref: ChartRef): Promise<{ ref: ChartRef; chart: Chart }> {
  const chart = tryParse(await fetchChartPage(ref.song), ref.difficulty);
  if (!chart) throw analysisError("chartNotReadable", `${ref.song.title} ${ref.difficulty}`);
  const level = (await fetchLevels().catch(() => null))?.get(ref.song.tag)?.[ref.difficulty];
  return { ref: { ...ref, level: level ?? ref.level }, chart };
}
