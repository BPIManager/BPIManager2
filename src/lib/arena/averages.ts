import { readFile } from "fs/promises";
import { join } from "path";
import type { ArenaAverageRow } from "@/utils/analytics/targetScores";

/** アリーナランク別の平均スコア（cron が作る集計）。集計がないバージョンでは例外になる */
export async function readArenaAverages(version: string, level: 11 | 12): Promise<ArenaAverageRow[]> {
  const file = join(process.cwd(), "public", "data", "metrics", "arena", `${version}_${level}.json`);
  return JSON.parse(await readFile(file, "utf-8"));
}
