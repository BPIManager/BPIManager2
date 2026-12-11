import type { ElementId } from "@bpim/chart-detect";
import type { SongWithScore } from "@/types/songs/score";
import type { PredictedScore, SongTendency } from "@/types/songs/tendency";
import type { ElementTendency, TendencySong } from "@/types/stats/elementTendency";

export const tendencyHref = (userId: string, version: string, element?: ElementId) => `/users/${userId}/tendency/${version}${element ? `/${element}` : ""}`;

/** 差を符号付きで表す。EXスコアと同じくカンマ区切りにしない */
export const formatGap = (gap: number): string => (gap > 0 ? `+${gap}` : String(gap));

/** 差が大きい（得意な）順。比べられないものは最後 */
export const sortTendencies = (elements: ElementTendency[]): ElementTendency[] => [...elements].sort((a, b) => (b.scoreGap ?? -Infinity) - (a.scoreGap ?? -Infinity));

/** 予想スコアまでの伸びしろ。未プレーか、予想がなければ null */
export const gainOf = (exScore: number | null, predicted: PredictedScore | null | undefined): number | null => (exScore === null || !predicted ? null : predicted.exScore - exScore);

/** 楽曲一覧の行に出す値（songId → 値） */
export function toSongTendencies(songs: TendencySong[], label: string): Map<number, SongTendency> {
  const max = Math.max(...songs.map((s) => s.share));
  return new Map(songs.map(({ songId, share, predicted }) => [songId, { label, share, ratio: max > 0 ? share / max : 0, predicted }]));
}

/** 一覧に含まれる曲だけを残し、要素の強さと予想スコアを `tendency` に持たせる */
export const pickTendencySongs = (songs: SongWithScore[], tendencies: Map<number, SongTendency>): SongWithScore[] =>
  songs.flatMap((song) => {
    const tendency = tendencies.get(song.songId);
    return tendency ? [{ ...song, tendency }] : [];
  });
