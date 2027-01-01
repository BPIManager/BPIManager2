import { readFile } from "fs/promises";
import { MemoryCache } from "@/lib/cache/memoryCache";
import { getLatestDateJson } from "./latestRanking";

interface RankingJson {
  /** name は DJ NAME */
  grades?: { players?: { id?: string; name?: string; arena_class?: string }[] }[];
}

export interface RankedPlayer {
  /** ハイフンなし */
  iidxId: string;
  /** A1〜B5。載っていなければ null */
  arenaClass: string | null;
}

/** DJ NAME（正規化済み） → プレイヤー。同じ DJ NAME の人は複数いる */
export type DjNameIndex = ReadonlyMap<string, readonly RankedPlayer[]>;

/** 全角・半角と大文字・小文字、前後の空白の違いをなくす */
export const normalizeDjName = (name: string): string => name.normalize("NFKC").trim().toUpperCase();

export function buildDjNameIndex(data: RankingJson): DjNameIndex {
  const index = new Map<string, Map<string, RankedPlayer>>();
  for (const player of (data.grades ?? []).flatMap((g) => g.players ?? [])) {
    const key = normalizeDjName(player.name ?? "");
    if (!key || !player.id) continue;
    const id = player.id.replace(/-/g, "");
    if (!/^\d{8}$/.test(id)) continue;
    const arenaClass = player.arena_class?.toUpperCase() || null;
    index.set(key, (index.get(key) ?? new Map()).set(id, { iidxId: id, arenaClass }));
  }
  return new Map([...index].map(([name, players]) => [name, [...players.values()]]));
}

const cache = new MemoryCache<"singleton", { source: string; index: Promise<DjNameIndex> }>();

async function readIndex(file: string): Promise<DjNameIndex> {
  const index = buildDjNameIndex(JSON.parse(await readFile(file, "utf-8")));
  if (index.size === 0) console.warn("[djNames] ランキングから DJ NAME を読み取れませんでした。JSON の形が変わっていないか確かめてください");
  return index;
}

/**
 * 公式アリーナのランキングに載っているプレイヤーを、DJ NAME の完全一致で探す。
 * @returns ランキングを読めないときは空（ほかの検索を止めない）
 */
export async function findPlayersByDjName(djName: string): Promise<readonly RankedPlayer[]> {
  const key = normalizeDjName(djName);
  if (!key) return [];
  let cached = cache.get("singleton");
  try {
    const latest = getLatestDateJson();
    if (!latest) return [];
    const source = `${latest.sourceFile}:${latest.mtimeMs}`;
    if (cached?.source !== source) {
      cached = { source, index: readIndex(latest.absolutePath) };
      cache.set("singleton", cached);
    }
    return (await cached!.index).get(key) ?? [];
  } catch (error) {
    // 書き込み途中の JSON を読んだときなど。次の検索で読み直す
    if (cache.get("singleton") === cached) cache.delete("singleton");
    console.warn("[djNames] ランキングを読み込めませんでした", error);
    return [];
  }
}

/** DJ NAME の完全一致で見つかったプレイヤーの IIDX ID（ハイフンなし） */
export async function findIidxIdsByDjName(djName: string): Promise<readonly string[]> {
  return (await findPlayersByDjName(djName)).map((p) => p.iidxId);
}
