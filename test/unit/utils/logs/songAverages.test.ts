import { describe, expect, it } from "vitest";
import { BpiCalculator } from "@/lib/bpi";
import { calcSessionBpi } from "@/lib/bpi/sessionBpi";
import {
  averageBpi,
  averageScoreRate,
  sessionBpi,
} from "@/utils/logs/songAverages";

const song = (
  difficulty: string,
  bpi: number | null,
  exScore: number,
  notes = 1000,
  difficultyLevel = 12,
) => ({ difficulty, difficultyLevel, notes, current: { bpi, exScore } });

const SONGS = [
  song("LEGGENDARIA", 10, 1600),
  song("ANOTHER", 20, 1800),
  song("ANOTHER", 40, 1700),
];

describe("songAverages", () => {
  it("全体と内訳の平均を出す。BPI は難易度別", () => {
    const bpi = averageBpi(SONGS)!;
    expect(bpi.value).toBeCloseTo(70 / 3);
    expect(bpi.groups).toEqual([
      { group: "ANOTHER", count: 2, value: 30 },
      { group: "LEGGENDARIA", count: 1, value: 10 },
    ]);
    const rate = averageScoreRate(SONGS)!;
    expect(rate.value).toBeCloseTo(0.85);
  });

  it("スコアレートはレベル別に、低いレベルから出す", () => {
    const rate = averageScoreRate([
      ...SONGS,
      song("ANOTHER", 0, 1000, 1000, 11),
    ])!;
    expect(rate.groups.map((g) => [g.group, g.count])).toEqual([
      ["☆11", 1],
      ["☆12", 3],
    ]);
    expect(rate.groups[0].value).toBeCloseTo(0.5);
    expect(rate.groups[1].value).toBeCloseTo(0.85);
  });

  it("値を出せない曲は平均に入れない", () => {
    expect(averageBpi([...SONGS, song("HYPER", null, 0)])!.value).toBeCloseTo(
      70 / 3,
    );
    expect(averageScoreRate([song("ANOTHER", 1, 0, 0)])).toBeNull();
    expect(averageBpi([])).toBeNull();
  });
});

describe("sessionBpi", () => {
  const played = (difficulty: string, difficultyLevel: number, ex: number) => ({
    ...song(difficulty, 0, ex, 1500, difficultyLevel),
    kaidenAvg: 2600,
    wrScore: 2950,
    coef: undefined,
    mu: -6.5,
    sigma: 0.45,
    residualVar: undefined,
  });

  it("☆12 だけを、全体と難易度別に「今日のBPI」の式でまとめる", () => {
    const songs = [
      played("ANOTHER", 12, 2700),
      played("ANOTHER", 12, 2800),
      played("HYPER", 12, 2600),
      played("LEGGENDARIA", 11, 2900),
    ];
    const bpis = songs
      .slice(0, 3)
      .map((s) => BpiCalculator.calc(s.current.exScore, s as never)!);
    const result = sessionBpi(songs as never)!;
    expect(result.value).toBeCloseTo(calcSessionBpi(bpis)!);
    expect(result.groups.map((g) => [g.group, g.count])).toEqual([
      ["HYPER", 1],
      ["ANOTHER", 2],
    ]);
    expect(result.groups[1].value).toBeCloseTo(
      calcSessionBpi(bpis.slice(0, 2))!,
    );
  });

  it("☆12 の更新が無ければ null", () => {
    expect(sessionBpi([played("ANOTHER", 11, 2700)] as never)).toBeNull();
  });
});
