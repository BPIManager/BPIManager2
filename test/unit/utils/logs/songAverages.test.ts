import { describe, expect, it } from "vitest";
import { averageBpi, averageScoreRate } from "@/utils/logs/songAverages";

const song = (
  difficulty: string,
  bpi: number | null,
  exScore: number,
  notes = 1000,
) => ({ difficulty, notes, current: { bpi, exScore } });

const SONGS = [
  song("LEGGENDARIA", 10, 1600),
  song("ANOTHER", 20, 1800),
  song("ANOTHER", 40, 1700),
];

describe("songAverages", () => {
  it("全体と難易度別の平均を、難易度の順に出す", () => {
    const bpi = averageBpi(SONGS)!;
    expect(bpi.value).toBeCloseTo(70 / 3);
    expect(bpi.byDifficulty).toEqual([
      { difficulty: "ANOTHER", count: 2, value: 30 },
      { difficulty: "LEGGENDARIA", count: 1, value: 10 },
    ]);
    const rate = averageScoreRate(SONGS)!;
    expect(rate.value).toBeCloseTo(0.85);
    expect(rate.byDifficulty[0].value).toBeCloseTo(0.875);
  });

  it("値を出せない曲は平均に入れない", () => {
    expect(averageBpi([...SONGS, song("HYPER", null, 0)])!.value).toBeCloseTo(
      70 / 3,
    );
    expect(averageScoreRate([song("ANOTHER", 1, 0, 0)])).toBeNull();
    expect(averageBpi([])).toBeNull();
  });
});
