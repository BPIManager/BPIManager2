import type { JudgedNote } from "@/types/videoAnalysis/analysis";

/** 一覧と譜面に出す判定。FAST/SLOW の絞り込みは GR/GD にだけ効く */
export type ViewFilter = {
  gr: boolean;
  gd: boolean;
  bd: boolean;
  poor: boolean;
  fast: boolean;
  slow: boolean;
};

export const DEFAULT_FILTER: ViewFilter = {
  gr: true,
  gd: true,
  bd: true,
  poor: true,
  fast: true,
  slow: true,
};

export function isVisible(j: JudgedNote, f: ViewFilter): boolean {
  if (j.judge === "pg" || !f[j.judge]) return false;
  if (j.timing === "fast" || j.timing === "slow") return f[j.timing];
  return true;
}
