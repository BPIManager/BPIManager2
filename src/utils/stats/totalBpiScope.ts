import { IIDX_DIFFICULTIES, IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";

/** 総合BPIの母数にする譜面の範囲 */
export interface TotalBpiScope {
  levels: string[];
  difficulties: string[];
}

/** 絞り込みを総合BPIの範囲に直す。何も選んでいない条件は、すべて選んだものとして扱う */
export const resolveTotalBpiScope = (levels: readonly string[], difficulties: readonly string[]): TotalBpiScope => ({
  levels: IIDX_LEVELS.filter((l) => levels.length === 0 || levels.includes(l)),
  difficulties: IIDX_DIFFICULTIES.filter((d) => difficulties.length === 0 || difficulties.includes(d)),
});

/** 範囲の表記（例: "☆12"、"☆11+☆12"、"☆12 [A][L]"）。難易度は、すべてのときは省く */
export const totalBpiScopeLabel = ({ levels, difficulties }: TotalBpiScope): string => {
  const level = levels.map((l) => `☆${l}`).join("+");
  if (difficulties.length === IIDX_DIFFICULTIES.length) return level;
  return `${level} ${difficulties.map((d) => `[${d[0]}]`).join("")}`;
};
