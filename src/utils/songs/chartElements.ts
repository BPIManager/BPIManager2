import type { ElementId, Section } from "@bpim/chart-detect";
import { SONG_ELEMENTS, TENDENCY_MIN_SHARE } from "@/constants/iidx/songElements";
import type { SongElements } from "@/types/songs/songElements";

/** 順位（0〜100）を「上位 X%」の X にする */
export const topPercent = (strength: number): number => Math.max(1, Math.round(100 - strength));

/** 区間の小節番号 */
export const formatSection = ({ from, to }: Pick<Section, "from" | "to">): string => (from === to ? `${from}小節` : `${from}〜${to}小節`);

const TOP_ELEMENTS = 3;

/** 一覧に短く出す、目立つ要素（割合の大きい順） */
export const topElements = (elements: SongElements): { element: ElementId; share: number }[] =>
  SONG_ELEMENTS.map((element) => ({ element, share: elements?.[element] ?? 0 }))
    .filter((e) => e.share >= TENDENCY_MIN_SHARE)
    .sort((a, b) => b.share - a.share)
    .slice(0, TOP_ELEMENTS);

/** 割合（0〜1）を % の整数にする */
export const sharePercent = (share: number): number => Math.round(share * 100);
