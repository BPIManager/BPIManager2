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

const average = (
  songs: SongScore[],
  valueOf: (song: SongScore) => number | null,
): SongAverage | null => {
  const values = songs.flatMap((s) => {
    const value = valueOf(s);
    return value === null ? [] : [{ difficulty: s.difficulty, value }];
  });
  if (values.length === 0) return null;
  const mean = (items: typeof values) =>
    items.reduce((sum, v) => sum + v.value, 0) / items.length;
  return {
    value: mean(values),
    byDifficulty: DIFFICULTY_ORDER.flatMap((difficulty) => {
      const items = values.filter((v) => v.difficulty === difficulty);
      return items.length === 0
        ? []
        : [{ difficulty, count: items.length, value: mean(items) }];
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
