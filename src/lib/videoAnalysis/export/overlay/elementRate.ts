import type { SceneNote } from "@/types/videoAnalysis/export";

/** 失点（PGREAT との差）。GREAT は 1 点、GOOD 以下は 2 点 */
export const lost = (n: SceneNote) => (n.judge === "pg" ? 0 : n.judge === "gr" ? 1 : 2);

/** EX スコア率（0〜1）。ノーツが無ければ null */
export const sceneRate = (notes: SceneNote[]): number | null => (notes.length ? 1 - notes.reduce((s, n) => s + lost(n), 0) / (notes.length * 2) : null);

export const percent = (rate: number | null): string => (rate === null ? "-" : `${(rate * 100).toFixed(1)}%`);
