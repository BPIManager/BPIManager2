import { useRouter } from "next/router";
import type { ElementId } from "@bpim/chart-detect";
import { PRACTICE_DEFAULT_ELEMENT, PRACTICE_DEFAULT_LEVELS, PRACTICE_LEVELS } from "@/constants/iidx/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";

/** 練習曲の絞り込み。譜面を見て戻ってきたときに残るよう、URL に持つ */
export function usePracticeFilter() {
  const router = useRouter();
  const { element: rawElement, levels: rawLevels } = router.query;
  const element = SONG_ELEMENTS.find((e) => e === rawElement) ?? PRACTICE_DEFAULT_ELEMENT;
  const picked = typeof rawLevels === "string" ? rawLevels.split(",").map(Number) : PRACTICE_DEFAULT_LEVELS;
  const levels = PRACTICE_LEVELS.filter((l) => picked.includes(l));

  const update = (next: Record<string, string>) => router.replace({ query: { ...router.query, ...next } }, undefined, { shallow: true, scroll: false });
  const setElement = (e: ElementId) => update({ element: e });
  const toggleLevel = (level: number) => update({ levels: PRACTICE_LEVELS.filter((l) => (l === level) !== levels.includes(l)).join(",") });

  return { element, levels, setElement, toggleLevel };
}
