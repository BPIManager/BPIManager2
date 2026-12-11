import { ELEMENT_LABELS, type Section } from "@bpim/chart-detect";
import { SONG_ELEMENTS, elementDensity } from "@/constants/iidx/songElements";
import type { SongElements } from "@/types/songs/songElements";

/** 順位（0〜100）を「上位 X%」の X にする */
export const topPercent = (strength: number): number => Math.max(1, Math.round(100 - strength));

/** 区間の小節番号 */
export const formatSection = ({ from, to }: Pick<Section, "from" | "to">): string => (from === to ? `${from}小節` : `${from}〜${to}小節`);

/** レーダーの値（要素名 → 濃さ） */
export const elementRadar = (elements: SongElements): Record<string, number> =>
  Object.fromEntries(SONG_ELEMENTS.map((e) => [ELEMENT_LABELS[e], elementDensity(elements?.[e] ?? 0)]));

/** 割合（0〜1）を % の整数にする */
export const sharePercent = (share: number): number => Math.round(share * 100);
