import { analyzeChart, DETECT_VERSION, summarizeChart } from "@bpim/chart-detect";
import { parseChart, type Difficulty } from "@bpim/textage";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { chartElementsRepo } from "@/lib/db/domains/chartElements";
import { textagePagePath } from "@/utils/songs/links";
import { createPageLoader, type PageResult } from "./pages";

export interface ChartElementsResult {
  analyzed: number;
  /** 解析できなかった譜面と理由 */
  skipped: { songId: number; title: string; difficulty: string; reason: string }[];
}

interface Options {
  /** textage から新しく取るページ数の上限 */
  fetchLimit?: number;
  /** textage へ取りに行く間隔（ms） */
  delayMs?: number;
}

/**
 * まだ解析していない（または古い版で解析した）☆10〜12 の譜面を解析し、要素の強さを保存する。
 * ノーツ数が楽曲マスタと合わない譜面は、別の譜面を読んでいるおそれがあるので保存しない。
 */
export async function updateChartElements({ fetchLimit = 50, delayMs = 5000 }: Options = {}): Promise<ChartElementsResult> {
  const done = await chartElementsRepo.getAnalyzedSongIds(DETECT_VERSION);
  const songs = (await allSongsRepo.getAllLevelMaster()).filter((s) => (PRACTICE_LEVELS as readonly number[]).includes(s.difficultyLevel) && !done.has(s.songId));
  const load = createPageLoader(fetchLimit, delayMs);
  const result: ChartElementsResult = { analyzed: 0, skipped: [] };
  for (const song of songs) {
    const reason = await analyzeOne(song, load).catch((e: unknown) => (e instanceof Error ? e.message : String(e)));
    if (reason === null) result.analyzed++;
    else result.skipped.push({ songId: song.songId, title: song.title, difficulty: song.difficulty, reason });
  }
  console.log(`[ChartElements] analyzed ${result.analyzed}, skipped ${result.skipped.length}`);
  for (const s of result.skipped) console.log(`[ChartElements] skipped ${s.songId} ${s.title} [${s.difficulty}]: ${s.reason}`);
  return result;
}

type Song = Awaited<ReturnType<typeof allSongsRepo.getAllLevelMaster>>[number];

/** 1 譜面を解析して保存する。できなければ理由を返す */
async function analyzeOne(song: Song, load: (page: string) => Promise<PageResult>): Promise<string | null> {
  const page = textagePagePath(song.textage);
  if (!page) return "textage の URL がない";
  const loaded = await load(page);
  if ("reason" in loaded) return loaded.reason;
  const chart = parseChart(loaded.html, song.difficulty as Difficulty);
  if (chart.notes.length !== song.notes) return `ノーツ数が違う（マスタ ${song.notes}・textage ${chart.notes.length}）`;
  if (chart.notes.some((n) => !Number.isFinite(n.ms))) return "ノーツの時刻を計算できない";
  await chartElementsRepo.replaceForSong(song.songId, summarizeChart(analyzeChart(chart)), DETECT_VERSION);
  return null;
}
