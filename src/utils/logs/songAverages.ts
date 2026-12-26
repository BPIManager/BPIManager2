import { BpiCalculator } from "@/lib/bpi";
import { calcSessionBpi } from "@/lib/bpi/sessionBpi";
import type { BatchDetailItem } from "@/types/logs/batchDetail";

type SongScore = Pick<
  BatchDetailItem,
  "difficulty" | "difficultyLevel" | "notes"
> & {
  current: { exScore: number; bpi: number | null };
};

export interface AverageItem {
  /** 難易度名か、「☆12」の形のレベル */
  group: string;
  count: number;
  value: number;
}

export interface SongAverage {
  value: number;
  /** 曲のある区分だけを並べる */
  groups: AverageItem[];
}

interface Grouping {
  order: string[];
  of: (song: SongScore) => string;
}

const BY_DIFFICULTY: Grouping = {
  order: ["HYPER", "ANOTHER", "LEGGENDARIA"],
  of: (s) => s.difficulty,
};

const BY_LEVEL: Grouping = {
  order: ["☆11", "☆12"],
  of: (s) => `☆${s.difficultyLevel}`,
};

const mean = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

const average = <T extends SongScore>(
  songs: T[],
  valueOf: (song: T) => number | null,
  grouping: Grouping = BY_DIFFICULTY,
  aggregate: (values: number[]) => number = mean,
): SongAverage | null => {
  const values = songs.flatMap((s) => {
    const value = valueOf(s);
    return value === null ? [] : [{ group: grouping.of(s), value }];
  });
  if (values.length === 0) return null;
  const total = (items: typeof values) => aggregate(items.map((i) => i.value));
  return {
    value: total(values),
    groups: grouping.order.flatMap((group) => {
      const items = values.filter((v) => v.group === group);
      return items.length === 0
        ? []
        : [{ group, count: items.length, value: total(items) }];
    }),
  };
};

/** 単曲BPIの平均。BPIを計算できない曲は除く */
export const averageBpi = (songs: SongScore[]) =>
  average(songs, (s) => s.current.bpi ?? null);

/** スコアレート（EXスコア÷理論値、0〜1）の平均。ノーツ数の無い曲は除く */
export const averageScoreRate = (songs: SongScore[]) =>
  average(
    songs,
    (s) => (s.notes > 0 ? s.current.exScore / (s.notes * 2) : null),
    BY_LEVEL,
  );

type SessionSong = SongScore &
  Pick<
    BatchDetailItem,
    "kaidenAvg" | "wrScore" | "coef" | "mu" | "sigma" | "residualVar"
  >;

/** 今日のBPI（☆12 だけの総合BPI）。☆12 の更新が無ければ null */
export const sessionBpi = (songs: SessionSong[]) =>
  average(
    songs.filter((s) => s.difficultyLevel === 12),
    (s) =>
      BpiCalculator.calc(s.current.exScore, {
        notes: s.notes,
        kaidenAvg: s.kaidenAvg ?? null,
        wrScore: s.wrScore ?? null,
        coef: s.coef,
        mu: s.mu,
        sigma: s.sigma,
        residualVar: s.residualVar,
      }),
    BY_DIFFICULTY,
    (values) => calcSessionBpi(values) ?? 0,
  );
