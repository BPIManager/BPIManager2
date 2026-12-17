import type { Analysis } from "@/types/videoAnalysis/analysis";
import type { Note } from "@/types/videoAnalysis/chart";
import type { Tally } from "@/types/videoAnalysis/summary";

export const emptyTally = (): Tally => ({ notes: 0, gr: 0, gd: 0, bd: 0, poor: 0, fast: 0, slow: 0 });

/** 判定の無いノーツ（まれ）は、ノーツ数にだけ数える */
export function addNote(t: Tally, a: Analysis, note: Note) {
  const j = a.judged.get(note.index);
  t.notes++;
  if (!j) return;
  if (j.judge !== "pg") t[j.judge]++;
  if (j.timing === "fast") t.fast++;
  if (j.timing === "slow") t.slow++;
}

/** EX スコア率（0〜1）。PGREAT は、ノーツ数からほかの判定を引いた残り */
export const exRate = (t: Tally): number => (t.notes ? 1 - (t.gr + 2 * (t.gd + t.bd + t.poor)) / (2 * t.notes) : 0);

export const poorRate = (t: Tally): number => (t.notes ? t.poor / t.notes : 0);
