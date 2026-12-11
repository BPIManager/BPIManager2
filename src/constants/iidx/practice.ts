import type { ElementId } from "@bpim/chart-detect";

/** 要素を解析する難易度レベル */
export const PRACTICE_LEVELS = [10, 11, 12] as const;

/** 練習曲の一覧で、はじめに選んでおく難易度レベル */
export const PRACTICE_DEFAULT_LEVELS: readonly number[] = [10, 11];

export const PRACTICE_DEFAULT_ELEMENT: ElementId = "jack";
