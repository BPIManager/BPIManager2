import { ELEMENT_SORT_OPTIONS } from "@/constants/iidx/songElements";
import type { SongListItem } from "@/types/songs/songInfo";
import type { SortKey, SortDir } from "@/types/songs/songList";
import { getMaxBpm } from "./getMaxBPM";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "title", label: "曲名" },
  { value: "notes", label: "ノート数" },
  { value: "bpm", label: "BPM" },
  ...ELEMENT_SORT_OPTIONS,
];

export function getBpmNum(bpm: string): number {
  return getMaxBpm(bpm);
}

export function getSortValue(
  song: SongListItem,
  key: SortKey,
): string | number {
  switch (key) {
    case "title":
      return song.title;
    case "notes":
      return song.notes;
    case "bpm":
      return getBpmNum(song.bpm);
    default: {
      const option = ELEMENT_SORT_OPTIONS.find((o) => o.value === key);
      return (option && song.elements?.[option.element]) ?? -1;
    }
  }
}

export function filterAndSortSongs(
  songs: SongListItem[],
  search: string,
  levels: Set<string>,
  difficulties: Set<string>,
  sortKey: SortKey,
  sortDir: SortDir,
): SongListItem[] {
  let result = songs;

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter((s) => s.title.toLowerCase().includes(q));
  }
  if (levels.size > 0) {
    result = result.filter((s) => levels.has(String(s.difficultyLevel)));
  }
  if (difficulties.size > 0) {
    result = result.filter((s) => difficulties.has(s.difficulty));
  }

  return [...result].sort((a, b) => {
    const av = getSortValue(a, sortKey);
    const bv = getSortValue(b, sortKey);
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    return sortDir === "asc" ? cmp : -cmp;
  });
}
