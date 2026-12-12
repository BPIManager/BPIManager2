import path from "node:path";
import { analyzeChart, type ElementId } from "@bpim/chart-detect";
import { extractPresses, rankPatterns } from "@bpim/lane-ticket";
import { createCachedTextageLoader } from "@/lib/cron/songPatterns/textagePages";
import { focusNotes } from "./patternFocus";
import { parseSongChart } from "./songPatterns";

/** 1 つの要素を重視した 5040 通りの順位 */
export interface FocusRanking {
  /** 順位の良い順（同順位は並びの順）に並べた、1P の並び */
  order: string[];
  byPattern: Map<string, { rank: number; topRatio: number }>;
}

interface RankableSong {
  songId: number;
  difficulty: string;
  notes: number;
  textage: string;
}

/** 覚えておく順位の数。1 つあたり 5040 行の小さな Map */
const CACHE_SIZE = 64;
const cache = new Map<string, Promise<FocusRanking | null>>();
const loadPage = createCachedTextageLoader(process.env.TEXTAGE_CACHE_DIR ?? path.join(process.cwd(), ".cache", "textage"), 1500);

/**
 * songPatterns に保存していない要素を重視した順位を、譜面ページから計算する。計算した順位は新しく使った順に覚えておく。
 * 譜面ページが読めない・ノーツ数が合わない譜面は null
 */
export function rankWithElement(song: RankableSong, element: ElementId): Promise<FocusRanking | null> {
  const key = `${song.songId}:${element}`;
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  const pending = compute(song, element).catch(() => null);
  cache.set(key, pending);
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value!);
  // 読めなかったものは覚えず、次にまた試す
  void pending.then((r) => r === null && cache.delete(key));
  return pending;
}

async function compute(song: RankableSong, element: ElementId): Promise<FocusRanking | null> {
  const parsed = parseSongChart(await loadPage(song.textage.split("?")[0]!), song);
  if (!parsed.ok) return null;
  const { chart } = parsed;
  const ranking = rankPatterns(extractPresses(chart), { focus: { notes: focusNotes(chart, analyzeChart(chart), element) } });
  const sorted = [...ranking.patterns].sort((a, b) => a.rank - b.rank || a.pattern.localeCompare(b.pattern));
  return {
    order: sorted.map((p) => p.pattern),
    byPattern: new Map(sorted.map((p) => [p.pattern, { rank: p.rank, topRatio: p.topRatio }])),
  };
}
