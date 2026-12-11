import { CHART_ELEMENTS, type ElementId } from "@bpim/chart-detect";

/** 要素を解析する難易度レベル */
export const PRACTICE_LEVELS = [10, 11, 12] as const;

/** 練習曲の一覧で、はじめに選んでおく難易度レベル */
export const PRACTICE_DEFAULT_LEVELS: readonly number[] = [10, 11];

/** 練習曲を探せる要素。ピークは攻略サイトの分類と合わないため出さない */
export const PRACTICE_ELEMENTS: readonly ElementId[] = CHART_ELEMENTS.filter((e) => e !== "peak");

export const PRACTICE_DEFAULT_ELEMENT: ElementId = "jack";

/** 練習曲に出す強さの下限（☆12 の譜面の中での位置。50 = 真ん中） */
export const PRACTICE_MIN_STRENGTH = 50;
