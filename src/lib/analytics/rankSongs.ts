import type { SongWithScore } from "@/types/songs/score";
import type { TargetScore } from "@/utils/analytics/targetScores";

export const COMPARE_ORDERS = ["winning", "losing", "close"] as const;
export type CompareOrder = (typeof COMPARE_ORDERS)[number];

export interface ComparedScore extends TargetScore {
  /** 自分 − 相手 */
  exDiff: number;
  bpiDiff: number | null;
}

export interface ComparedSong {
  song: SongWithScore & { exScore: number };
  /** 比較相手の指定順 */
  vs: ComparedScore[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** 未プレイ（スコアなし・0点）は比べられないので、その相手の比較結果を作らない */
export function compareWith(
  song: SongWithScore,
  target: TargetScore | undefined,
): ComparedScore | null {
  if (!song.exScore || !target?.exScore) return null;
  const bpiDiff =
    song.bpi == null || target.bpi === null ? null : round2(song.bpi - target.bpi);
  return { ...target, exDiff: song.exScore - target.exScore, bpiDiff };
}

/** 自分と相手の全員がプレイ済みの譜面だけを、相手全員との比較つきで返す */
export function compareSongs(
  songs: SongWithScore[],
  targets: ReadonlyMap<number, TargetScore>[],
): ComparedSong[] {
  return songs.flatMap((song) => {
    const vs = targets.map((t) => compareWith(song, t.get(song.songId)));
    if (vs.some((v) => v === null)) return [];
    return [{ song: song as ComparedSong["song"], vs: vs as ComparedScore[] }];
  });
}

/**
 * 相手全員との差で並べる。winning と close は一番手強い相手との差、losing は一番勝てている相手との差を見る。
 * BPI の差を出せない譜面は、BPI で並べるときは除く。
 */
export function rankSongs(
  compared: ComparedSong[],
  order: CompareOrder,
  metric: "bpi" | "ex",
): ComparedSong[] {
  const scored = compared.flatMap((row) => {
    const diffs = row.vs.map((v) => (metric === "bpi" ? v.bpiDiff : v.exDiff));
    if (diffs.some((d) => d === null)) return [];
    const values = diffs as number[];
    const key =
      order === "losing"
        ? Math.max(...values)
        : order === "winning"
          ? -Math.min(...values)
          : Math.abs(Math.min(...values));
    return [{ row, key }];
  });
  return scored
    .sort((a, b) => a.key - b.key || a.row.song.songId - b.row.song.songId)
    .map((s) => s.row);
}
