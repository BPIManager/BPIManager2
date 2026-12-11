import type { ElementId } from "@bpim/chart-detect";
import { PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS, TENDENCY_MIN_SHARE, TENDENCY_MIN_STRENGTH, isSongElement } from "@/constants/iidx/songElements";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { chartElementsRepo } from "@/lib/db/domains/chartElements";
import type { SongElements } from "@/types/songs/songElements";

export interface ElementValue {
  strength: number;
  average: number;
  share: number;
  isMain: boolean;
}

export type ElementValues = Partial<Record<ElementId, ElementValue>>;

/** 曲名と難易度から、その譜面の要素を引く。songs と allSongs は songId が違うため */
export type ElementProfiles = Map<string, ElementValues>;

const TTL_MS = 10 * 60 * 1000;

let cache: { data: Promise<ElementProfiles>; at: number } | null = null;

export const chartKey = (s: { title: string; difficulty: string | null }) => `${s.title}___${s.difficulty}`;

/** 解析済みの全譜面の要素。行数が多く、変わるのも週に 1 度なのでプロセス内に持つ */
export function getElementProfiles(): Promise<ElementProfiles> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  const entry = { data: load(), at: Date.now() };
  cache = entry;
  entry.data.catch(() => {
    if (cache === entry) cache = null;
  });
  return entry.data;
}

/** テスト用 */
export const clearElementProfiles = () => {
  cache = null;
};

async function load(): Promise<ElementProfiles> {
  const [songs, rows] = await Promise.all([allSongsRepo.getAllLevelMaster(), chartElementsRepo.getAllValues()]);
  const bySongId = new Map<number, ElementValues>();
  for (const { songId, element, strength, average, share, isMain } of rows) {
    if (!isSongElement(element)) continue;
    const values = bySongId.get(songId) ?? {};
    values[element] = { strength, average, share, isMain: isMain === 1 };
    bySongId.set(songId, values);
  }
  const profiles: ElementProfiles = new Map();
  for (const s of songs) {
    if (!(PRACTICE_LEVELS as readonly number[]).includes(s.difficultyLevel)) continue;
    const values = bySongId.get(s.songId);
    if (values) profiles.set(chartKey(s), values);
  }
  return profiles;
}

/** 楽曲一覧に付ける形（強い小節の割合だけ）にする */
export function toSongElements(values: ElementValues | undefined): SongElements {
  if (!values) return null;
  return Object.fromEntries(SONG_ELEMENTS.map((e) => [e, Math.round((values[e]?.share ?? 0) * 1000) / 1000]));
}

/** 楽曲の行に要素を付ける */
export async function withElements<T extends { title: string; difficulty: string | null }>(songs: T[]): Promise<(T & { elements: SongElements })[]> {
  const profiles = await getElementProfiles();
  return songs.map((s) => ({ ...s, elements: toSongElements(profiles.get(chartKey(s))) }));
}

/** その要素の曲として数えるか */
export const hasTendency = (v: ElementValue | undefined): boolean => !!v && (v.isMain || (v.strength >= TENDENCY_MIN_STRENGTH && v.share >= TENDENCY_MIN_SHARE));
