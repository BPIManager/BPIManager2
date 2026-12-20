import { CHART_ELEMENTS, ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";

/** 楽曲の傾向として扱う要素。ピークは攻略サイトの分類と合わないため出さない */
export const SONG_ELEMENTS: readonly ElementId[] = CHART_ELEMENTS.filter((e) => e !== "peak");

export const isSongElement = (v: unknown): v is ElementId => (SONG_ELEMENTS as readonly unknown[]).includes(v);

/** 楽曲一覧のソートキー（既存の title・notes 等と区別するため接頭辞を付ける） */
export type ElementSortKey = `el_${ElementId}`;

export const ELEMENT_SORT_OPTIONS = SONG_ELEMENTS.map((e) => ({ value: `el_${e}` as ElementSortKey, label: ELEMENT_LABELS[e], element: e }));

/** 譜面傾向別実力分析を出すレベル */
export const TENDENCY_LEVEL = 12;

/** 要素別の分析を取れるレベル。順位は ☆12 だけ付く */
export const TENDENCY_API_LEVELS: readonly number[] = [11, 12];

/** 楽曲詳細の Song タブ（予想スコア・傾向・練習曲）を出すレベル */
export const SONG_TAB_LEVELS: readonly number[] = [11, 12];

/** その要素がある曲とみなす、強い小節の割合 */
export const MIN_SHARE = 0.08;
/** 固まって出る要素や、低いレベルでは強い小節が少ない要素は、条件をゆるめる */
export const MIN_SHARE_BY_ELEMENT: Partial<Record<ElementId, number>> = { jack: 0.05, stairs: 0.065, doubleStairs: 0.065, density: 0.03, soflan: 0.055 };

/** 一覧に目立つ要素として出す、強い小節の割合 */
export const TOP_ELEMENT_MIN_SHARE = 0.1;

/** 類似の比較で上限とする、強い小節の割合 */
const DENSITY_FULL_SHARE = 0.4;

/** 強い小節の割合（0〜1）を、類似の比較に使う濃さ（0〜100）にする。少ない側の差も見えるよう平方根にする */
export const elementDensity = (share: number): number => Math.round(Math.sqrt(Math.min(share / DENSITY_FULL_SHARE, 1)) * 100);
