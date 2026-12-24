import type { BatchDetailItem } from "@/types/logs/batchDetail";
import type { ShareCardSong } from "@/types/share/card";

/** ANOTHER 以外は曲名だけでは譜面が分からないので、印を付ける */
const SUFFIX: Record<string, string> = { HYPER: " [H]", LEGGENDARIA: " [L]" };

/** 更新ログの 1 曲を、シェアカードに描く形にする */
export const toShareCardSong = (song: BatchDetailItem): ShareCardSong => ({
  title: `${song.title}${SUFFIX[song.difficulty] ?? ""}`,
  chart: `☆${song.difficultyLevel} ${song.difficulty}`,
  exScore: song.current.exScore,
  exDiff: song.previous ? song.current.exScore - song.previous.exScore : null,
  bpi: song.current.bpi,
  prevBpi: song.previous?.bpi ?? null,
  clearState: song.current.clearState,
});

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
