import { SONG_ELEMENTS, elementDensity } from "@/constants/iidx/songElements";
import { songSearchRepo } from "@/lib/db/domains/songs/search";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import type { IIDXVersion } from "@/types/iidx/version";
import { chartKey, getElementProfiles, toSongElements, type ElementValues } from "./profiles";

/** 目立つ要素がない譜面どうしも比べられるよう、全体の平均の位置を弱めに混ぜる */
const AVERAGE_WEIGHT = 0.5;

const toVector = (values: ElementValues): number[] =>
  SONG_ELEMENTS.flatMap((e) => [elementDensity(values[e]?.share ?? 0), (values[e]?.average ?? 0) * AVERAGE_WEIGHT]);

/** 要素の出方の違い（小さいほど似ている） */
export function elementDistance(a: ElementValues, b: ElementValues): number {
  const vb = toVector(b);
  return Math.sqrt(toVector(a).reduce((sum, x, i) => sum + (x - vb[i]) ** 2, 0));
}

/** 同じレベルの中で、譜面の要素の出方が似ている曲（似ている順） */
export async function findSimilarSongs(songId: number, version: IIDXVersion, limit = 10): Promise<SimilarSongItem[]> {
  const [songs, profiles] = await Promise.all([songSearchRepo.getSongList(version), getElementProfiles()]);
  const target = songs.find((s) => s.songId === songId);
  const base = target && profiles.get(chartKey(target));
  if (!target || !base) return [];
  return songs
    .flatMap((s) => {
      const values = profiles.get(chartKey(s));
      if (!values || s.songId === songId || s.difficultyLevel !== target.difficultyLevel) return [];
      const { title, difficulty, difficultyLevel, notes, bpm } = s;
      return [
        {
          songId: s.songId,
          title,
          difficulty,
          difficultyLevel,
          notes,
          bpm,
          elements: toSongElements(values),
          common: SONG_ELEMENTS.filter((e) => base[e]?.isMain && values[e]?.isMain),
          distance: elementDistance(base, values),
        },
      ];
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}
