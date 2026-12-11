import { CHART_ELEMENTS, ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";

/** 楽曲の傾向として扱う要素。ピークは攻略サイトの分類と合わないため出さない */
export const SONG_ELEMENTS: readonly ElementId[] = CHART_ELEMENTS.filter((e) => e !== "peak");

export const isSongElement = (v: unknown): v is ElementId => (SONG_ELEMENTS as readonly unknown[]).includes(v);

/** 楽曲一覧のソートキー（既存の title・notes 等と区別するため接頭辞を付ける） */
export type ElementSortKey = `el_${ElementId}`;

export const ELEMENT_SORT_OPTIONS = SONG_ELEMENTS.map((e) => ({ value: `el_${e}` as ElementSortKey, label: ELEMENT_LABELS[e], element: e }));

/** 得意・苦手傾向を出すレベル */
export const TENDENCY_LEVEL = 12;

/** 楽曲詳細の Song タブ（予想スコア・傾向・練習曲）を出すレベル */
export const SONG_TAB_LEVELS: readonly number[] = [11, 12];

/** その要素の曲として数える条件（☆12 の中での強さの順位と、強い小節の割合）。譜面の主な要素ならこれに満たなくても数える */
export const TENDENCY_MIN_STRENGTH = 90;
export const TENDENCY_MIN_SHARE = 0.1;

/** 類似の比較で上限とする、強い小節の割合 */
const DENSITY_FULL_SHARE = 0.4;

/** 強い小節の割合（0〜1）を、類似の比較に使う濃さ（0〜100）にする。少ない側の差も見えるよう平方根にする */
export const elementDensity = (share: number): number => Math.round(Math.sqrt(Math.min(share / DENSITY_FULL_SHARE, 1)) * 100);

/** 要素の短い説明 */
export const ELEMENT_DESCRIPTIONS: Partial<Record<ElementId, string>> = {
  density: "1秒あたりのノーツ数が多い曲",
  chord: "3つ以上の同時押しが多い曲",
  gachi: "2つ以上の同時押しが速く続く曲",
  scratch: "皿の枚数が多い曲",
  scratchMix: "皿と鍵盤を一緒に取る配置が多い曲",
  jack: "同じ鍵盤を続けて叩く配置が多い曲",
  trill: "2か所を交互に叩く配置が多い曲",
  denim: "重ならない同時押しを交互に叩く配置が多い曲",
  stairs: "隣の鍵盤へ順に進む単押しの配置が多い曲",
  doubleStairs: "2つの階段が同時に流れる配置が多い曲",
  charge: "CNを押しながら叩く配置や、ずれたCNが多い曲",
  zure: "同時押しがわずかにずれた配置が多い曲",
  delay: "16分や3連から外れた不規則なリズムが多い曲",
  soflan: "途中でBPMが変わる曲",
};

/** 鍵盤の並び順で決まる要素。RANDOM を付けると形が変わる */
export const LANE_ORDER_ELEMENTS: readonly ElementId[] = ["stairs", "doubleStairs"];
