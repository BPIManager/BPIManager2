import type { ElementId } from "@bpim/chart-detect";

/** 要素を解析する難易度レベル */
export const PRACTICE_LEVELS = [10, 11, 12] as const;

/** 練習曲の一覧で、はじめに選んでおく難易度レベル */
export const PRACTICE_DEFAULT_LEVELS: readonly number[] = [10, 11];

export const PRACTICE_DEFAULT_ELEMENT: ElementId = "jack";

/** 練習曲に出す強さの下限（☆12 の譜面の中での位置。50 = 真ん中） */
export const PRACTICE_MIN_STRENGTH = 50;
