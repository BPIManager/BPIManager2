/** 割合（0〜1）を、小数 1 桁の % にする */
export const percent = (ratio: number) => Math.round(ratio * 1000) / 10;

/** 小数 1 桁に丸める。-0 は 0 にする */
export const round1 = (n: number) => Math.round(n * 10) / 10 || 0;
