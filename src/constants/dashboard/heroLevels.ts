import type { BPI_CALCABLE_LEVELS } from "@/constants/iidx/bpiDifficulties";

/** 総合BPIの面で、横に払って替えるレベルの組（左から順） */
export const HERO_LEVELS: readonly (readonly BPI_CALCABLE_LEVELS[])[] = [
  ["11"],
  ["12"],
  ["11", "12"],
];
