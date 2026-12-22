import { useRouter } from "next/router";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { PLAY_OPTIONS, type PlayOption } from "@/types/songs/playOptions";

export const RECOMMENDED_OPTION_LEVELS = [11, 12] as const;
const DEFAULT_LEVELS: readonly number[] = [12];

/** URL の 1 項目を、選べる値だけにして返す。項目がなければ fallback */
function parse<T extends string | number>(raw: string | string[] | undefined, choices: readonly T[], fallback: readonly T[]): T[] {
  const picked = typeof raw === "string" ? raw.split(",") : null;
  return choices.filter((c) => (picked ? picked.includes(String(c)) : fallback.includes(c)));
}

/** 楽曲別推奨オプションの絞り込み。楽曲ページから戻ってきたときに残るよう、URL に持つ */
export function useRecommendedOptionsFilter() {
  const router = useRouter();
  const option = PLAY_OPTIONS.find((o) => o === router.query.option) ?? PLAY_OPTIONS[0];
  const levels = parse<number>(router.query.levels, RECOMMENDED_OPTION_LEVELS, DEFAULT_LEVELS);
  const difficulties = parse<string>(router.query.difficulties, IIDX_DIFFICULTIES, IIDX_DIFFICULTIES);

  const update = (next: Record<string, string>) => router.replace({ query: { ...router.query, ...next } }, undefined, { shallow: true, scroll: false });
  const toggled = <T>(all: readonly T[], selected: readonly T[], value: T) => all.filter((v) => (v === value) !== selected.includes(v)).join(",");

  return {
    option,
    levels,
    difficulties,
    setOption: (o: PlayOption) => update({ option: o }),
    toggleLevel: (level: number) => update({ levels: toggled<number>(RECOMMENDED_OPTION_LEVELS, levels, level) }),
    toggleDifficulty: (d: string) => update({ difficulties: toggled<string>(IIDX_DIFFICULTIES, difficulties, d) }),
  };
}
