import path from "node:path";
import type { Chart } from "@bpim/textage";
import { createCachedTextageLoader } from "@/lib/cron/songPatterns/textagePages";
import { parseSongChart } from "./songPatterns";

/** 譜面ページを読むのに要る、楽曲マスタの列 */
export interface ChartSong {
  difficulty: string | null;
  notes: number | string | null;
  textage: string | null;
}

const loadPage = createCachedTextageLoader(process.env.TEXTAGE_CACHE_DIR ?? path.join(process.cwd(), ".cache", "textage"), 1500);

/** 楽曲の譜面を textage のページ（ディスクに保存して使い回す）から読む。ページがない・読めない・ノーツ数が合わない譜面は null */
export async function loadSongChart(song: ChartSong): Promise<Chart | null> {
  if (!song.textage || !song.difficulty) return null;
  try {
    const parsed = parseSongChart(await loadPage(song.textage.split("?")[0]!), { difficulty: song.difficulty, notes: Number(song.notes) });
    return parsed.ok ? parsed.chart : null;
  } catch {
    return null;
  }
}
