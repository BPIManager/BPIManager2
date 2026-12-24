import { BpiCalculator } from "@/lib/bpi";
import { calcSessionBpi } from "@/lib/bpi/sessionBpi";
import type { BatchDetailItem } from "@/types/logs/batchDetail";

type SongScore = Pick<BatchDetailItem, "difficulty" | "notes"> & {
  current: { exScore: number; bpi: number | null };
};

export interface AverageItem {
  difficulty: string;
  count: number;
  value: number;
}

export interface SongAverage {
  value: number;
  /** 曲のある難易度だけを、HYPER・ANOTHER・LEGGENDARIA の順に並べる */
  byDifficulty: AverageItem[];
}

const DIFFICULTY_ORDER = ["HYPER", "ANOTHER", "LEGGENDARIA"];

const mean = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

const average = <T extends SongScore>(
  songs: T[],
  valueOf: (song: T) => number | null,
  aggregate: (values: number[]) => number = mean,
): SongAverage | null => {
  const values = songs.flatMap((s) => {
    const value = valueOf(s);
    return value === null ? [] : [{ difficulty: s.difficulty, value }];
  });
  if (values.length === 0) return null;
  const total = (items: typeof values) => aggregate(items.map((i) => i.value));
  return {
    value: total(values),
    byDifficulty: DIFFICULTY_ORDER.flatMap((difficulty) => {
      const items = values.filter((v) => v.difficulty === difficulty);
      return items.length === 0
        ? []
        : [{ difficulty, count: items.length, value: total(items) }];
    }),
  };
};

/** 単曲BPIの平均。BPIを計算できない曲は除く */
export const averageBpi = (songs: SongScore[]) =>
  average(songs, (s) => s.current.bpi ?? null);

/** スコアレート（EXスコア÷理論値、0〜1）の平均。ノーツ数の無い曲は除く */
export const averageScoreRate = (songs: SongScore[]) =>
  average(songs, (s) =>
    s.notes > 0 ? s.current.exScore / (s.notes * 2) : null,
  );

type SessionSong = SongScore &
  Pick<
    BatchDetailItem,
    | "difficultyLevel"
    | "kaidenAvg"
    | "wrScore"
    | "coef"
    | "mu"
    | "sigma"
    | "residualVar"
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
    (values) => calcSessionBpi(values) ?? 0,
  );
