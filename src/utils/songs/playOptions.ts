import { HIT_RATIO } from "@/lib/tickets/playOptions";
import type { PlayOption, PlayOptionResult, PlayOptionsSide, PlaySideKey, RecommendedPlayOptions } from "@/types/songs/playOptions";

/**
 * 曲の詳細で目立たせるオプション。S-RANDOM と、それを除いて一番上のもの。一覧の絞り込みでも同じものを推奨とする。
 * 一番上が正規か MIRROR で、もう一方も当たりの並びなら、両方を推奨とする
 */
export function highlightedOptions({ options }: Pick<PlayOptionsSide, "options">): PlayOption[] {
  const best = options.find((r) => r.option !== "S-RANDOM");
  const isHit = (r: PlayOptionResult) => "topRatio" in r && r.topRatio <= HIT_RATIO;
  const withOther = !!best && isHit(best);
  return options.filter((r) => r.option === "S-RANDOM" || r === best || (withOther && isHit(r))).map((r) => r.option);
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
