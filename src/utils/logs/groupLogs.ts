import dayjs from "@/lib/dayjs";
import type { TopScore, UpdateLog } from "@/types/logs/batches";

export type LogGranularity = "day" | "week" | "month";

/** 1 行に出す曲の数 */
const TOP_SCORES = 3;

export interface LogGroup {
  /** 日は YYYY-MM-DD、週は月曜の YYYY-MM-DD、月は YYYY-MM */
  key: string;
  /** まとめのページを開く日付（YYYY-MM-DD） */
  representativeDate: string;
  /** 見出しを分けるキー。日と週は YYYY-MM、月は YYYY */
  section: string;
  /** 新しい順 */
  logs: UpdateLog[];
  songCount: number;
  /** 更新した日の数 */
  dayCount: number;
  bpiDelta: number;
  /** 期間の終わりの総合BPI */
  totalBpi: number;
  /** BPI の高い順 */
  topScores: TopScore[];
}

export interface LogSection {
  key: string;
  bpiDelta: number;
  /** 月・年の終わりの総合BPI */
  totalBpi: number;
  /** いちばん伸びた行の伸び。棒の右端になる */
  maxDelta: number;
}

const keyOf = (createdAt: string, granularity: LogGranularity) => {
  const d = dayjs(createdAt).tz();
  if (granularity === "month") return d.format("YYYY-MM");
  return (granularity === "week" ? d.startOf("isoWeek") : d).format(
    "YYYY-MM-DD",
  );
};

const topOf = (logs: UpdateLog[]) => {
  const best = new Map<string, TopScore>();
  for (const score of logs.flatMap((l) => l.topScores)) {
    const seen = best.get(score.title);
    if (!seen || score.bpi > seen.bpi) best.set(score.title, score);
  }
  return [...best.values()].sort((a, b) => b.bpi - a.bpi).slice(0, TOP_SCORES);
};

/**
 * 更新ログを日・週・月ごとにまとめる
 *
 * @param logs - 新しい順の更新ログ
 */
export function groupLogs(
  logs: UpdateLog[],
  granularity: LogGranularity,
): LogGroup[] {
  const byKey = new Map<string, UpdateLog[]>();
  for (const log of logs) {
    const key = keyOf(log.createdAt, granularity);
    byKey.set(key, [...(byKey.get(key) ?? []), log]);
  }
  return [...byKey].map(([key, items]) => ({
    key,
    representativeDate: dayjs(items[0].createdAt).tz().format("YYYY-MM-DD"),
    section: key.slice(0, granularity === "month" ? 4 : 7),
    logs: items,
    songCount: items.reduce((n, l) => n + (l.songCount || 0), 0),
    dayCount: new Set(items.map((l) => keyOf(l.createdAt, "day"))).size,
    bpiDelta: items.reduce((n, l) => n + (l.diff || 0), 0),
    totalBpi: items[0].totalBpi,
    topScores: topOf(items),
  }));
}

/** 見出し（月・年）ごとの合計。ページで区切られても、その月・年の全体を数える */
export function sectionTotals(groups: LogGroup[]): Map<string, LogSection> {
  const totals = new Map<string, LogSection>();
  for (const g of groups) {
    const s = totals.get(g.section);
    totals.set(g.section, {
      key: g.section,
      bpiDelta: (s?.bpiDelta ?? 0) + g.bpiDelta,
      totalBpi: s?.totalBpi ?? g.totalBpi,
      maxDelta: Math.max(s?.maxDelta ?? 0, g.bpiDelta),
    });
  }
  return totals;
}
