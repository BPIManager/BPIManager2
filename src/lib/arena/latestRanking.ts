import { existsSync, readdirSync, statSync } from "fs";
import { join } from "path";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { MemoryCache } from "@/lib/cache/memoryCache";

/** 公式アリーナのクラスランキングを、cron が日ごとに保存する場所 */
export const ARENA_DATA_DIR = join(process.cwd(), "public", "data", "metrics", "arena_official");

export interface LatestRankingFile {
  absolutePath: string;
  sourceFile: string;
  /** 開催中は同じ日付のファイルが上書きされるので、新しさは更新時刻で見る */
  mtimeMs: number;
}

const cache = new MemoryCache<"singleton", { result: LatestRankingFile | null; checkedAt: number }>();
const TTL_MS = 60_000;

function findLatest(): LatestRankingFile | null {
  const versionDir = join(ARENA_DATA_DIR, latestVersion);
  if (!existsSync(versionDir)) return null;
  const latest = readdirSync(versionDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .at(-1);
  if (!latest) return null;
  const absolutePath = join(versionDir, latest);
  return { absolutePath, sourceFile: `${latestVersion}/${latest}`, mtimeMs: statSync(absolutePath).mtimeMs };
}

/** 最新バージョンの、いちばん新しいランキングのファイル */
export function getLatestDateJson(): LatestRankingFile | null {
  const now = Date.now();
  const cached = cache.get("singleton");
  if (cached && now - cached.checkedAt < TTL_MS) return cached.result;
  const result = findLatest();
  cache.set("singleton", { result, checkedAt: now });
  return result;
}
