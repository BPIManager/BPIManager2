import type { BatchDetailItem } from "@/types/logs/batchDetail";
import type { ShareCardOrder, ShareCardSong } from "@/types/share/card";
import { getPriorSelfBest } from "@/utils/logs/getSelfBestCompare";

/** ANOTHER 以外は曲名だけでは譜面が分からないので、印を付ける */
const SUFFIX: Record<string, string> = { HYPER: " [H]", LEGGENDARIA: " [L]" };

/** 更新ログの 1 曲を、シェアカードに描く形にする */
export const toShareCardSong = (song: BatchDetailItem): ShareCardSong => {
  const best = getPriorSelfBest(song)?.exScore ?? null;
  return {
    title: `${song.title}${SUFFIX[song.difficulty] ?? ""}`,
    chart: `☆${song.difficultyLevel} ${song.difficulty}`,
    exScore: song.current.exScore,
    maxScore: song.notes * 2,
    exDiff: song.previous ? song.current.exScore - song.previous.exScore : null,
    bestDiff: best === null ? null : song.current.exScore - best,
    bpi: song.current.bpi,
    prevBpi: song.previous?.bpi ?? null,
    clearState: song.current.clearState,
  };
};

/** 前の記録からの BPI の伸び。初めての記録は 0 として並べる */
const growthOf = (song: ShareCardSong): number =>
  song.prevBpi === null ? 0 : song.bpi - song.prevBpi;

/** まとめに載せる順に曲を並べる */
export const sortShareCardSongs = (
  songs: readonly ShareCardSong[],
  order: ShareCardOrder,
): ShareCardSong[] =>
  [...songs].sort(
    (a, b) =>
      (order === "growth" ? growthOf(b) - growthOf(a) : 0) || b.bpi - a.bpi,
  );

/** 前の記録からいちばん BPI が伸びた曲の位置。全曲が初めてなら BPI がいちばん高い曲 */
export function bestSongIndex(songs: readonly ShareCardSong[]): number {
  const updated = songs.some((s) => s.prevBpi !== null);
  const scoreOf = (s: ShareCardSong) =>
    updated ? (s.prevBpi === null ? -Infinity : s.bpi - s.prevBpi) : s.bpi;
  return songs.reduce(
    (best, song, i) => (scoreOf(song) > scoreOf(songs[best]) ? i : best),
    0,
  );
}
