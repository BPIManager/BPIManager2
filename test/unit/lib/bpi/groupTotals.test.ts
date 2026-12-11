import { describe, expect, it } from "vitest";
import { BpiCalculator } from "@/lib/bpi";

const songs = Array.from({ length: 12 }, (_, i) => ({ songId: i, notes: 1500, wrScore: 2950, kaidenAvg: 2500, coef: 1, mu: -6 - i / 20, sigma: 0.4, residualVar: 0.05 }));
// 最後の 2 曲は未プレー
const scores = songs.slice(0, 10).map((s) => ({ songId: s.songId, notes: s.notes, exScore: 2500 + s.songId * 30 }));
const total = (weight: (id: number) => number | undefined) => BpiCalculator.calculateGroupTotals(scores, songs, new Map([["g", songs.map((s) => ({ ...s, weight: weight(s.songId) }))]])).get("g")!;

describe("calculateGroupTotals", () => {
  it("重みがどれも同じなら、重みを付けないときと同じ値になる", () => {
    expect(total(() => 2)).toBeCloseTo(total(() => undefined), 2);
  });

  it("重い曲のスコアに寄る", () => {
    expect(total((id) => (id >= 8 && id < 10 ? 5 : 1))).toBeGreaterThan(total(() => 1));
    expect(total((id) => (id < 2 ? 5 : 1))).toBeLessThan(total(() => 1));
  });
});

describe("calculateContributions", () => {
  const weighted = songs.map((s) => ({ ...s, weight: s.songId < 2 ? 3 : 1 }));
  const rows = BpiCalculator.calculateContributions(scores, songs, weighted);

  it("合計が、総合 BPI から床を引いた値になる", () => {
    expect([...rows.values()].reduce((sum, r) => sum + r.value, 0)).toBeCloseTo(total((id) => (id < 2 ? 3 : 1)) + 15, 1);
  });

  it("比重は重みの割合で、合計が 1 になる", () => {
    expect([...rows.values()].reduce((sum, r) => sum + r.ratio, 0)).toBeCloseTo(1);
    expect(rows.get(0)!.ratio / rows.get(5)!.ratio).toBeCloseTo(3);
  });
});
