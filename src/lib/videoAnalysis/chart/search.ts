import type { TextageSong } from "@/types/videoAnalysis/chart";
import { normalizedSimilarity, normalizeTitle } from "@/lib/videoAnalysis/title/normalize";

/** 検索用に、曲名（サブタイトル込み）とアーティストを正規化しておく */
export type SongIndex = { song: TextageSong; title: string; artist: string }[];

export const indexSongs = (songs: TextageSong[]): SongIndex =>
  songs.map((song) => ({ song, title: normalizeTitle(`${song.title}${song.subtitle}`), artist: normalizeTitle(song.artist) }));

/**
 * 曲名・アーティストで曲を探す。曲名の前方一致 → 曲名の部分一致 → アーティストの部分一致 の順に並べる。
 * どれにも当たらないときだけ、曲名の近さ（打ち間違い）で探す
 * @param query 入力された文字（全角・記号・大文字小文字は区別しない）
 */
export function searchSongs(index: SongIndex, query: string, limit = 20): TextageSong[] {
  const q = normalizeTitle(query);
  if (!q) return [];
  const rank = (e: SongIndex[number]): number => {
    if (e.title.startsWith(q)) return 4;
    if (e.title.includes(q)) return 3;
    if (e.artist.includes(q)) return 2;
    // 打ち間違いは、同じくらいの長さの曲名とだけ比べる
    const sim = normalizedSimilarity(e.title.slice(0, q.length + 2), q);
    return sim >= 0.7 ? sim : 0;
  };
  const ranked = index.map((e) => ({ e, r: rank(e) })).filter((x) => x.r > 0);
  const exact = ranked.filter((x) => x.r >= 2);
  return (exact.length ? exact : ranked)
    .sort((a, b) => b.r - a.r || a.e.title.length - b.e.title.length)
    .slice(0, limit)
    .map((x) => x.e.song);
}
