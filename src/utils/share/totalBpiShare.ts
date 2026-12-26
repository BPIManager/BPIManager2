import dayjs from "@/lib/dayjs";
import type { TopPeriod, TotalBpiShareSong } from "@/types/share/totalBpi";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";

const DATE = "YYYY-MM-DD";

/** 期間の最初の日。今作は、記録をすべて対象にするので null */
export const periodStart = (
  period: TopPeriod,
  now: dayjs.Dayjs = dayjs().tz(),
): string | null =>
  period === "version"
    ? null
    : now.startOf(period === "week" ? "isoWeek" : "month").format(DATE);

/** 期間に入る前の日（ここまでの値と比べる） */
export const dayBefore = (date: string): string =>
  dayjs(date).subtract(1, "day").format(DATE);

/** since 以降に更新した譜面の、BPI の高い順。同じ譜面は最後の更新だけを数える */
export function topSongs(
  history: readonly Pick<BpiHistoryItem, "date" | "updatedSongs">[],
  since: string | null,
  count = 3,
): TotalBpiShareSong[] {
  const latest = new Map<string, number>();
  for (const day of history) {
    if (since !== null && day.date.slice(0, 10) < since) continue;
    for (const song of day.updatedSongs) latest.set(song.title, song.newBpi);
  }
  return [...latest]
    .map(([title, bpi]) => ({ title, bpi }))
    .sort((a, b) => b.bpi - a.bpi)
    .slice(0, count);
}

export const signedBpi = (value: number): string =>
  `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
