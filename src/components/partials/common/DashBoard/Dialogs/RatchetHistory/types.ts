import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";

// 潜在スキルa(実力指標)はBPIとスケールが異なるので専用の装飾色を使う(design-guidelines.md参照)
export const SKILL_COLOR = "#a78bfa";

/** 面全体で見る値。総合BPI（推定値とベスト値）か、実力指標 */
export type RatchetMetric = "bpi" | "skill";

/** 値の桁数。実力指標は動きが小さいので 1 桁多く出す */
export const METRIC_DIGITS: Record<RatchetMetric, number> = {
  bpi: 2,
  skill: 3,
};

/** 表示する桁に丸める。丸めて 0 になる変化は、動きなしとして扱う */
const rounded = (value: number, metric: RatchetMetric) =>
  Number(value.toFixed(METRIC_DIGITS[metric])) || 0;

export const formatChange = (value: number, metric: RatchetMetric) => {
  const v = rounded(value, metric);
  return `${v > 0 ? "+" : ""}${v.toFixed(METRIC_DIGITS[metric])}`;
};

export const changeTone = (value: number, metric: RatchetMetric) => {
  const v = rounded(value, metric);
  return v > 0 ? "success" : v < 0 ? "danger" : "subtle";
};

/** 日付（YYYY-MM-DD・YYYY-MM）の画面での書き方 */
export const displayDate = (date: string) =>
  date
    .split("-")
    .map((part) => Number(part))
    .join("/");

export interface ChartPoint {
  date: string;
  raw: number;
  ratcheted: number;
  rawDelta: number;
  skill: number | null;
  skillDelta: number;
}

export const GROUP_BY_VALUES: StatsGroupBy[] = ["day", "week", "month"];

export interface HistoryStep {
  date: string;
  title: string;
  // 曲単位の場合のみ。日付単位では複数曲をまとめるため1曲分のスコアは表示しない
  newExScore?: number;
  newBpi?: number;
  rawAfter: number;
  // 比較対象の「直前」が存在しない(実質的な初回スコープ内プレイ/初日)場合はnull
  rawDelta: number | null;
  bestAfter: number;
  bestDelta: number | null;
  skillAfter: number | null;
  skillDelta: number | null;
}

export type ListGranularity = "song" | "date";

export type ContributionSortOrder = "date" | "impactDesc" | "impactAsc";

export const MAX_HISTORY_STEPS = 300;
