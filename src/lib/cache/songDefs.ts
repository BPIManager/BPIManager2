import { correctInfinitasTitle } from "@/utils/csv/correct-title";
import { songMasterRepo } from "@/lib/db/domains/songs/master";

export type CachedSongWithDef = {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  wrScore: number | null;
  kaidenAvg: number | null;
  coef: number | null;
  mu: number | null;
  sigma: number | null;
  residualVar: number | null;
};

/** マスタの更新は別プロセス（管理スクリプト・外部の定義計算）から入るため、無効化の呼び出しに頼らず TTL で追随する。 */
const CACHE_TTL_MS = 60 * 60 * 1000;

type CacheEntry = {
  data: Map<string, CachedSongWithDef>;
  loadedAt: number;
};

let cache: CacheEntry | null = null;
let loadingPromise: Promise<CacheEntry> | null = null;
/** 読み込み中に invalidate されたとき、古いデータで cache を戻さないための世代番号 */
let generation = 0;

async function loadCache(): Promise<Map<string, CachedSongWithDef>> {
  const rows = await songMasterRepo.getAllSongsWithCurrentDef();

  return new Map(
    rows.map((row) => [
      `${row.title}::${row.difficulty}`,
      row as CachedSongWithDef,
    ]),
  );
}

async function getOrLoadCache(): Promise<CacheEntry> {
  if (cache && Date.now() - cache.loadedAt < CACHE_TTL_MS) return cache;

  if (!loadingPromise) {
    const startedAt = generation;
    const promise: Promise<CacheEntry> = loadCache()
      .then((data) => {
        const entry = { data, loadedAt: Date.now() };
        if (generation === startedAt) cache = entry;
        return entry;
      })
      .finally(() => {
        if (loadingPromise === promise) loadingPromise = null;
      });
    loadingPromise = promise;
  }

  return loadingPromise;
}

export async function getSongWithDefCached(
  title: string,
  difficulty: string,
): Promise<CachedSongWithDef | null> {
  const { data } = await getOrLoadCache();
  return data.get(`${title}::${difficulty}`) ?? null;
}

/**
 * INFINITAS 表記の曲名を固定の対応表でアーケード表記に直して探す（あいまい照合はしない）。
 *
 * @returns 対応表に無い、または直した先にも曲が無ければ null
 */
export async function getSongWithDefByInfinitasTitle(
  title: string,
  difficulty: string,
): Promise<CachedSongWithDef | null> {
  const corrected = correctInfinitasTitle(title.trim());
  return corrected === title ? null : getSongWithDefCached(corrected, difficulty);
}

export function invalidateSongDefsCache(): void {
  generation += 1;
  cache = null;
  loadingPromise = null;
}
