import type { NextApiRequest } from "next";
import { BPM_BANDS } from "@/constants/iidx/bpmBands";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";
import type { StatsQuery } from "@/types/stats/query";
import type { IIDXVersion } from "@/types/iidx/version";
import type { ValidStep } from "@/schemas/stats/singleBPIDistribution";

export const L12_DIFFICULTIES = IIDX_DIFFICULTIES;

/**
 * 総合BPI・レーダーを記録している範囲（☆12・全難易度）と同じ絞り込みか。難易度の指定がなければ全難易度とみなす。
 * 記録済みの最高値（☆12・全難易度の値）を下限にしてよいのは、この範囲のときだけ
 */
export const isRecordedScope = (levels: readonly number[], difficulties: readonly string[]): boolean =>
  levels.length === 1 &&
  levels[0] === 12 &&
  (difficulties.length === 0 || IIDX_DIFFICULTIES.every((d) => difficulties.includes(d)));

/** 絞り込みに入る譜面か。指定がない（空の）条件では絞らない */
export const inScope = (
  song: { difficultyLevel: number | string | null; difficulty: string | null },
  { levels, difficulties }: Pick<StatsQuery, "levels" | "difficulties">,
): boolean =>
  (levels.length === 0 || levels.includes(Number(song.difficultyLevel))) &&
  (difficulties.length === 0 || (song.difficulty != null && difficulties.includes(song.difficulty)));

export function groupByOf(req: NextApiRequest): StatsGroupBy {
  return (req.query.groupBy as StatsGroupBy) || "day";
}

export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

export function getBpmBand(bpm: string | null | undefined): string {
  if (!bpm) return "Soflan";
  if (bpm.includes("-")) return "Soflan";
  const n = parseInt(bpm, 10);
  if (isNaN(n)) return "Soflan";
  for (const band of BPM_BANDS) {
    if (n >= band.min && n < band.max) return band.label;
  }
  return "Soflan";
}

/** ベストスコアのバージョンが不明な譜面をまとめるラベル */
export const UNKNOWN_BEST_VERSION_LABEL = "other";

const bestVersionRank = (label: string) => {
  if (label === UNKNOWN_BEST_VERSION_LABEL) return -2;
  const n = Number(label);
  return Number.isNaN(n) ? -1 : n;
};

interface ScoreLog {
  songId: number;
  version: string;
  logId: number | string;
  exScore: number;
  difficulty: string;
  difficultyLevel: number;
}

/**
 * 曲ごとの自己歴代ベストEXと、それを出したバージョンを求める。
 * ベストは各バージョンの最新ログのEXの最大。バージョンは、そのEXを持つログのうち最新のもの。
 */
export function pickBestVersionPerSong(logs: ScoreLog[]) {
  const bySong = new Map<number, ScoreLog[]>();
  for (const l of logs) {
    const arr = bySong.get(l.songId);
    if (arr) arr.push(l);
    else bySong.set(l.songId, [l]);
  }
  return [...bySong.values()].map((songLogs) => {
    const latestByVersion = new Map<string, ScoreLog>();
    for (const l of songLogs) {
      const cur = latestByVersion.get(l.version);
      if (!cur || Number(l.logId) > Number(cur.logId)) latestByVersion.set(l.version, l);
    }
    const best = Math.max(...[...latestByVersion.values()].map((l) => l.exScore));
    const bestLog = songLogs
      .filter((l) => l.exScore === best)
      .reduce((a, l) => (Number(l.logId) > Number(a.logId) ? l : a));
    return {
      bestExScore: best,
      bestVersion: bestLog.version,
      difficultyLevel: songLogs[0].difficultyLevel,
      difficulty: songLogs[0].difficulty,
    };
  });
}

/**
 * 自己歴代ベストを出したバージョン（新しい順、INFINITASは数値バージョンの後ろ）ごとに譜面件数を集計する。
 * ベストEXスコアが 0 以下の譜面は除外する。
 */
export function aggregateBestVersionCounts(
  rows: {
    bestExScore: number | null;
    bestVersion: string | null;
    difficultyLevel: number | null;
    difficulty: string | null;
  }[],
  filter: { levels: (number | string)[]; difficulties: string[] },
): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const r of rows) {
    if (!r.bestExScore || r.bestExScore <= 0) continue;
    if (
      filter.levels.length > 0 &&
      !filter.levels.includes(r.difficultyLevel as number)
    )
      continue;
    if (
      filter.difficulties.length > 0 &&
      !filter.difficulties.includes(r.difficulty as string)
    )
      continue;
    const key = r.bestVersion || UNKNOWN_BEST_VERSION_LABEL;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => bestVersionRank(b.label) - bestVersionRank(a.label));
}

export const DIFFICULTY_LABELS: Record<string, string> = {
  HYPER: "[H]",
  ANOTHER: "[A]",
  LEGGENDARIA: "[L]",
};

export type StepQuery = StatsQuery & { step: ValidStep };
export type NeighborQuery = StatsQuery & {
  limit: number;
  offset: number;
  n: number;
};
export type RecommendedQuery = StatsQuery & { limit: number; offset: number };
export type TotalBpiQuery = {
  userId: string;
  version: IIDXVersion;
  asOf?: string;
  /** 母数にするレベル・難易度。どちらも空なら ☆12・全難易度 */
  level: number[];
  difficulty: string[];
};
export type AaaQuery = {
  userId: string;
  version: IIDXVersion;
  level: number;
  customGoalRatio?: number;
  customGoalOffset?: number;
};
