import type { Section } from "@bpim/chart-detect";

/** 順位（0〜100）を「上位 X%」の X にする */
export const topPercent = (strength: number): number => Math.max(1, Math.round(100 - strength));

/** 区間の小節番号 */
export const formatSection = ({ from, to }: Pick<Section, "from" | "to">): string => (from === to ? `${from}小節` : `${from}〜${to}小節`);
