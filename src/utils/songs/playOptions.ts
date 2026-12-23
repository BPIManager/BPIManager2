import type { PlayOption, PlayOptionsSide, PlaySideKey, RecommendedPlayOptions } from "@/types/songs/playOptions";

/** 曲の詳細で目立たせるオプション。S-RANDOM と、それを除いて一番上のもの。一覧の絞り込みでも同じものを推奨とする */
export function highlightedOptions({ options }: Pick<PlayOptionsSide, "options">): PlayOption[] {
  const best = options.find((r) => r.option !== "S-RANDOM")?.option;
  return options.map((r) => r.option).filter((o) => o === "S-RANDOM" || o === best);
}

const keyOf = (s: { title: string; difficulty: string }) => `${s.title}___${s.difficulty}`;

/** 選んだオプションのどれかが、そのサイドで推奨の譜面だけを残す。推奨がない譜面は除く */
export function filterByPlayOptions<T extends { title: string; difficulty: string }>(
  songs: T[],
  items: readonly RecommendedPlayOptions[],
  side: PlaySideKey,
  selected: readonly PlayOption[],
): T[] {
  const matched = new Set(items.filter((i) => i[side].some((o) => selected.includes(o))).map(keyOf));
  return songs.filter((s) => matched.has(keyOf(s)));
}
