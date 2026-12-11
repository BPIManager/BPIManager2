import type { ElementId } from "@bpim/chart-detect";
import { SONG_ELEMENTS, elementDensity } from "@/constants/iidx/songElements";
import { songSearchRepo } from "@/lib/db/domains/songs/search";
import { standardize } from "@/lib/elementTendency/skill";
import type { SimilarSongItem } from "@/types/songs/songInfo";
import type { IIDXVersion } from "@/types/iidx/version";
import { chartKey, getElementProfiles, toSongElements, type ElementValues } from "./profiles";

/** 主な要素が 1 つ共通するごとに足す度合いと、数える上限 */
const COMMON_BONUS = 0.15;
const MAX_COMMON = 2;
/** よく似ていると言い切る度合い。これ以上の曲どうしは、プレイヤーの得意・不得意もはっきり揃う */
const CONFIDENT = 0.8;
/** 一覧に出す度合いの下限。これより下は、でたらめに選んだ曲とあまり変わらない */
const POSSIBLE = 0.5;

const toVector = (values: ElementValues): number[] =>
  SONG_ELEMENTS.flatMap((e) => [elementDensity(values[e]?.share ?? 0), values[e]?.average ?? 0, values[e]?.strength ?? 0]);

const commonElements = (a: ElementValues, b: ElementValues): ElementId[] => SONG_ELEMENTS.filter((e) => a[e]?.isMain && b[e]?.isMain);

function cosine(a: number[], b: number[]): number {
  const dot = (x: number[], y: number[]) => x.reduce((sum, v, i) => sum + v * y[i], 0);
  const norm = Math.sqrt(dot(a, a) * dot(b, b));
  return norm === 0 ? 0 : dot(a, b) / norm;
}

/**
 * 基準の譜面に似ている譜面を、似ている順に並べる。同じレベルの平均からの偏り方が近く、主な要素が共通するほど似ているとみなす。
 * @param baseId 基準の譜面
 * @param charts 同じレベルの全譜面（基準の譜面を含む）
 */
export function rankSimilar(baseId: number, charts: Map<number, ElementValues>): { songId: number; similarity: number; confident: boolean; common: ElementId[] }[] {
  const base = charts.get(baseId);
  if (!base) return [];
  const vectors = standardize(new Map([...charts].map(([id, values]) => [id, toVector(values)])));
  const origin = vectors.get(baseId)!;
  return [...charts]
    .filter(([id]) => id !== baseId)
    .map(([songId, values]) => {
      const common = commonElements(base, values);
      const similarity = cosine(origin, vectors.get(songId)!) + Math.min(common.length, MAX_COMMON) * COMMON_BONUS;
      return { songId, similarity, confident: similarity >= CONFIDENT, common };
    })
    .filter((s) => s.similarity >= POSSIBLE)
    .sort((a, b) => b.similarity - a.similarity);
}

/** 同じレベルの中で、譜面の要素の出方が似ている曲（似ている順） */
export async function findSimilarSongs(songId: number, version: IIDXVersion, limit = 10, offset = 0): Promise<SimilarSongItem[]> {
  const [songs, profiles] = await Promise.all([songSearchRepo.getSongList(version), getElementProfiles()]);
  const target = songs.find((s) => s.songId === songId);
  if (!target) return [];
  const sameLevel = new Map(songs.filter((s) => s.difficultyLevel === target.difficultyLevel && profiles.has(chartKey(s))).map((s) => [s.songId, s]));
  const charts = new Map([...sameLevel].map(([id, s]) => [id, profiles.get(chartKey(s))!]));
  return rankSimilar(songId, charts)
    .slice(offset, offset + limit)
    .map(({ songId: id, similarity, confident, common }) => {
      const { title, difficulty, difficultyLevel, notes, bpm, textage } = sameLevel.get(id)!;
      return { songId: id, title, difficulty, difficultyLevel, notes, bpm, textage, elements: toSongElements(charts.get(id)), common, confident, distance: 1 + MAX_COMMON * COMMON_BONUS - similarity };
    });
}
