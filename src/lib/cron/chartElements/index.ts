import { DETECT_VERSION } from "@bpim/chart-detect";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { chartElementsRepo } from "@/lib/db/domains/chartElements";
import { chartFeaturesRepo } from "@/lib/db/domains/chartFeatures";
import { analyzeSong } from "./analyze";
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
  const result = await analyzeSong(song, load);
  if ("reason" in result) return result.reason;
  // 解析済みかは chartElements の版で見るので、そちらを後に書く
  await chartFeaturesRepo.upsert(song.songId, result.features, DETECT_VERSION);
  await chartElementsRepo.replaceForSong(song.songId, result.summary, DETECT_VERSION);
  return null;
}
