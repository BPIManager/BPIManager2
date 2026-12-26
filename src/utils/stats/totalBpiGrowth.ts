import type { BpiHistoryItem } from "@/types/stats/bpiHistory";

type Point = Pick<BpiHistoryItem, "date" | "totalBpi">;

/** 画面に出す 2 桁どうしの差。見えている数字と食い違わないようにする */
export const diffOfShown = (now: number, before: number): number =>
  Number((Number(now.toFixed(2)) - Number(before.toFixed(2))).toFixed(2));

/**
 * その日の終わりから今までに伸びた幅。今の値も推移の最後から取り、同じ計算の値どうしで比べる。
 *
 * @param history - 日ごとの推移（古い順）
 * @param date - 比べる日（YYYY-MM-DD）
 * @returns その日までの記録が無ければ undefined
 */
export const growthSince = (
  history: readonly Point[] | undefined,
  date: string,
): number | undefined => {
  const now = history?.at(-1);
  const before = history?.findLast((d) => d.date.slice(0, 10) <= date);
  return now && before ? diffOfShown(now.totalBpi, before.totalBpi) : undefined;
};
