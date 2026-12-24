import dayjs from "@/lib/dayjs";

/** 更新の多さを集計する日数 */
export const ACTIVITY_WINDOW_DAYS = 30;

export interface ActivitySummary {
  /** 直近 30 日のうち更新した日数 */
  days: number;
  /** 直近 30 日に更新した件数 */
  count: number;
  /** 連続して更新している日数。今日まだ更新していなければ昨日までを数える */
  streak: number;
}

/**
 * 日ごとの更新件数から、直近の更新の多さをまとめる
 *
 * @param data - 更新のあった日と件数（日付は JST の暦日として読む）
 * @param today - 基準日（YYYY-MM-DD）
 */
export function summarizeActivity(
  data: { date: string; count: number }[],
  today: string,
): ActivitySummary {
  const counts = new Map(
    data
      .filter((d) => d.count > 0)
      .map((d) => [dayjs(d.date).tz().format("YYYY-MM-DD"), d.count]),
  );
  const base = dayjs.tz(today);
  const countAt = (ago: number) =>
    counts.get(base.subtract(ago, "day").format("YYYY-MM-DD")) ?? 0;

  const recent = Array.from({ length: ACTIVITY_WINDOW_DAYS }, (_, i) =>
    countAt(i),
  );
  const start = countAt(0) > 0 ? 0 : 1;
  let streak = 0;
  while (countAt(start + streak) > 0) streak++;

  return {
    days: recent.filter((c) => c > 0).length,
    count: recent.reduce((sum, c) => sum + c, 0),
    streak,
  };
}
