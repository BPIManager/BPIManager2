import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
  rmSync,
  statSync,
} from "fs";
import { join } from "path";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { MemoryCache } from "@/lib/cache/memoryCache";

export interface AreaRankInfo {
  area: string;
  areaRank: number;
  totalInArea: number;
}

const CACHE_VERSION = 2;

interface CacheFile {
  version: number;
  sourceFile: string;
  /** 元データの更新時刻。開催中は同じファイル名が上書きされるため、名前だけでは古さを判定できない */
  sourceMtimeMs: number;
  generatedAt: string;
  rankings: Record<string, AreaRankInfo>;
}

interface ArenaPlayer {
  id: string;
  area: string;
  arena_class: string;
  rank: number;
}

interface ArenaGrade {
  grade_id: number;
  players: ArenaPlayer[];
}

interface ArenaJson {
  fetchedAt: string;
  grades: ArenaGrade[];
}

const DATA_DIR = join(
  process.cwd(),
  "public",
  "data",
  "metrics",
  "arena_official",
);
const CACHE_DIR = join(DATA_DIR, "cache");
const CACHE_FILE = join(CACHE_DIR, "prefecture_rankings.json");

const memoryCache = new MemoryCache<"singleton", CacheFile>();
const latestDateJsonCache = new MemoryCache<
  "singleton",
  {
    result: {
      absolutePath: string;
      sourceFile: string;
      mtimeMs: number;
    } | null;
    checkedAt: number;
  }
>();
const LATEST_JSON_TTL_MS = 60_000;

function getLatestDateJson(): {
  absolutePath: string;
  sourceFile: string;
  mtimeMs: number;
} | null {
  const now = Date.now();
  const cached = latestDateJsonCache.get("singleton");
  if (cached && now - cached.checkedAt < LATEST_JSON_TTL_MS) {
    return cached.result;
  }

  const versionDir = join(DATA_DIR, latestVersion);
  if (!existsSync(versionDir)) {
    latestDateJsonCache.set("singleton", { result: null, checkedAt: now });
    return null;
  }

  const files = readdirSync(versionDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort();

  if (files.length === 0) {
    latestDateJsonCache.set("singleton", { result: null, checkedAt: now });
    return null;
  }

  const latest = files[files.length - 1];
  const absolutePath = join(versionDir, latest);
  const result = {
    absolutePath,
    sourceFile: `${latestVersion}/${latest}`,
    mtimeMs: statSync(absolutePath).mtimeMs,
  };
  latestDateJsonCache.set("singleton", { result, checkedAt: now });
  return result;
}

export function buildRankings(data: ArenaJson): Record<string, AreaRankInfo> {
  const areaPlayers: Record<
    string,
    { id: string; arenaClass: string; rank: number }[]
  > = {};

  for (const grade of data.grades) {
    for (const player of grade.players) {
      if (!player.id || !player.area) continue;
      const cls = player.arena_class?.toLowerCase() ?? "";
      if (!cls.startsWith("a")) continue;
      if (!areaPlayers[player.area]) areaPlayers[player.area] = [];
      areaPlayers[player.area].push({
        id: player.id,
        arenaClass: cls,
        rank: player.rank,
      });
    }
  }

  const rankings: Record<string, AreaRankInfo> = {};
  for (const [area, players] of Object.entries(areaPlayers)) {
    players.sort((a, b) =>
      a.arenaClass !== b.arenaClass
        ? a.arenaClass < b.arenaClass
          ? -1
          : 1
        : a.rank - b.rank,
    );
    const total = players.length;
    players.forEach((p, i) => {
      rankings[p.id] = { area, areaRank: i + 1, totalInArea: total };
    });
  }

  return rankings;
}

function generateCache(): CacheFile | null {
  const latest = getLatestDateJson();
  if (!latest) return null;

  const raw = readFileSync(latest.absolutePath, "utf-8");
  const data: ArenaJson = JSON.parse(raw);
  const rankings = buildRankings(data);

  const cache: CacheFile = {
    version: CACHE_VERSION,
    sourceFile: latest.sourceFile,
    sourceMtimeMs: latest.mtimeMs,
    generatedAt: new Date().toISOString(),
    rankings,
  };

  try {
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(CACHE_FILE, JSON.stringify(cache), "utf-8");
  } catch {}

  return cache;
}

function isCacheValid(
  cache: CacheFile,
  source: { sourceFile: string; mtimeMs: number },
): boolean {
  return (
    cache.version === CACHE_VERSION &&
    cache.sourceFile === source.sourceFile &&
    cache.sourceMtimeMs === source.mtimeMs
  );
}

function loadCache(): CacheFile | null {
  const latest = getLatestDateJson();
  if (!latest) return null;

  const cachedInMemory = memoryCache.get("singleton");
  if (cachedInMemory && isCacheValid(cachedInMemory, latest)) {
    return cachedInMemory;
  }
  memoryCache.clear();

  if (existsSync(CACHE_FILE)) {
    try {
      const raw = readFileSync(CACHE_FILE, "utf-8");
      const cache: CacheFile = JSON.parse(raw);
      if (isCacheValid(cache, latest)) {
        memoryCache.set("singleton", cache);
        return cache;
      }
      rmSync(CACHE_FILE, { force: true });
    } catch {}
  }

  const cache = generateCache();
  if (cache) memoryCache.set("singleton", cache);
  return cache;
}

export function getUserAreaRank(
  rawIidxId: string | null | undefined,
): AreaRankInfo | null {
  if (!rawIidxId) return null;

  const cache = loadCache();
  if (!cache) return null;

  const normalized = rawIidxId.replace(/^(\d{4})(\d{4})$/, "$1-$2");

  return cache.rankings[normalized] ?? cache.rankings[rawIidxId] ?? null;
}
