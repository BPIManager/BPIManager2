import { CHART_ELEMENTS, type ElementId, type ElementSummary, type Section } from "@bpim/chart-detect";
import { SONG_ELEMENTS, TOP_ELEMENT_MIN_SHARE } from "@/constants/iidx/songElements";
import type { SongElements } from "@/types/songs/songElements";
import type { SongNoteSpot } from "@/types/songs/songNotes";

/** 順位（0〜100）を「上位 X%」の X にする */
export const topPercent = (strength: number): number => Math.max(1, Math.round(100 - strength));

/** 区間の小節番号 */
export const formatSection = ({ from, to }: Pick<Section, "from" | "to">): string => (from === to ? `${from}小節` : `${from}〜${to}小節`);

/** 1 拍（4分）の長さ。小節内の位置は 4/4 の 1 小節 = 128 で数える */
const BEAT = 32;

/** 譜面の上の位置 */
export const spotParts = ({ measure, pos }: SongNoteSpot): { measure: number; beat: number } => ({
  measure,
  beat: Math.floor(pos / BEAT) + 1,
});

/** 譜面の要素を強い順に並べる。主な要素を先にする */
export function rankElements(summary: readonly ElementSummary[]): ElementId[] {
  const found = new Map(summary.map((s) => [s.element, s]));
  const score = (e: ElementId) => {
    const s = found.get(e);
    return s ? (s.main ? 1000 : 0) + s.average + s.strength : 0;
  };
  return [...CHART_ELEMENTS].sort((a, b) => score(b) - score(a));
}

const TOP_ELEMENTS = 3;

/** 一覧に短く出す、目立つ要素（割合の大きい順） */
export const topElements = (elements: SongElements): { element: ElementId; share: number }[] =>
  SONG_ELEMENTS.map((element) => ({ element, share: elements?.[element] ?? 0 }))
    .filter((e) => e.share >= TOP_ELEMENT_MIN_SHARE)
    .sort((a, b) => b.share - a.share)
    .slice(0, TOP_ELEMENTS);

/** 割合（0〜1）を % の整数にする */
export const sharePercent = (share: number): number => Math.round(share * 100);
