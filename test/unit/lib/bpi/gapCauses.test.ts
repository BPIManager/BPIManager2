import { describe, expect, it } from "vitest";
import { BpiCalculator } from "@/lib/bpi";
import { findGapCauses, lowestBpiLogs } from "@/lib/bpi/gapCauses";

const songs = Array.from({ length: 30 }, (_, i) => ({
  songId: i + 1,
  notes: 1000,
  kaidenAvg: 1600,
  wrScore: 1900,
  coef: 1.1,
  mu: 1.4,
  sigma: 0.5,
  residualVar: 0.04,
}));
const scoreFor = (bpi: number) => BpiCalculator.calcFromBPI(bpi, songs[0])!;
const log = (songId: number, bpi: number) => ({
  songId,
  bpi,
  exScore: scoreFor(bpi),
});
const totalOf = (logs: ReturnType<typeof log>[]) =>
  BpiCalculator.calculateTotalBPI(
    [...new Map(logs.map((l) => [l.songId, l])).values()].map((l) => ({
      songId: l.songId,
      notes: 1000,
      exScore: l.exScore,
    })),
    songs,
  );
const causesOf = async (
  before: ReturnType<typeof log>[],
  after: ReturnType<typeof log>[],
) => {
  const total = totalOf([...before, ...after]);
  return (await findGapCauses(before, after, songs, total)).map(
    (c) => c.log.songId,
  );
};

// 1〜10 は BPI 50 前後の実力。3 は基準の時点ですでに低い
const before = Array.from({ length: 10 }, (_, i) =>
  log(i + 1, i === 2 ? 5 : 50),
);

describe("findGapCauses", () => {
  it("基準より後に出した低いスコアを、下げ幅の大きい順に選ぶ", async () => {
    const after = [log(11, 20), log(12, 0), log(13, 70)];
    expect(totalOf([...before, ...after.slice(0, 2)])).toBeLessThan(
      totalOf(before),
    );
    expect(await causesOf(before, after)).toEqual([12, 11]);
  });

  it("その後の更新で解消した曲と、基準の時点から低い曲は含めない", async () => {
    expect(
      await causesOf(before, [log(11, 0), log(12, 0), log(11, 65)]),
    ).toEqual([12]);
  });

  it("集計対象でない曲は見ない", async () => {
    expect(await causesOf(before, [log(999, 0)])).toEqual([]);
  });

  it("多くても5曲まで", async () => {
    const after = Array.from({ length: 8 }, (_, i) => log(11 + i, 0));
    expect(await causesOf(before, after)).toHaveLength(5);
  });
});

describe("lowestBpiLogs", () => {
  it("曲ごとの今のスコアから、BPIの低い順に5曲まで選ぶ", () => {
    const logs = [log(1, 0), ...[10, 20, 30, 40, 50].map((bpi, i) => log(i + 2, bpi)), log(1, 60)];
    expect(lowestBpiLogs(logs).map((l) => l.songId)).toEqual([2, 3, 4, 5, 6]);
  });
});
