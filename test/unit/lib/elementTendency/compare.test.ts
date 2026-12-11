import { describe, expect, it } from "vitest";
import { compareBpi } from "@/lib/elementTendency/compare";

// 平均 20、ばらつき 10
const all = Array.from({ length: 40 }, (_, i) => (i % 2 ? 30 : 10));

const compare = (own: number[], rest: number[]) => compareBpi(own.map((bpi) => ({ bpi, weight: 1 })), rest);

describe("compareBpi", () => {
  it("全体の平均との差を返し、差が大きいときだけ得意・苦手にする", () => {
    expect(compare(Array(10).fill(30), all)).toEqual({ bpiGap: 10, verdict: "strong" });
    expect(compare(Array(10).fill(10), all)).toEqual({ bpiGap: -10, verdict: "weak" });
    expect(compare(Array(100).fill(21), all)).toEqual({ bpiGap: 1, verdict: "even" });
  });

  it("1 曲だけ極端に低くても苦手にしない", () => {
    expect(compare([-200, 20, 20, 20, 20, 20], all).verdict).toBe("even");
  });

  it("その傾向の曲が少なければ判定せず、全体の曲が少なければ差も出さない", () => {
    expect(compare([30, 30, 30, 30], all)).toEqual({ bpiGap: 10, verdict: null });
    expect(compare([30], [30, 10])).toEqual({ bpiGap: null, verdict: null });
    expect(compare([], all)).toEqual({ bpiGap: null, verdict: null });
  });

  it("重い曲ほど平均に効く", () => {
    expect(compareBpi([{ bpi: 30, weight: 3 }, { bpi: 10, weight: 1 }], all)).toMatchObject({ bpiGap: 5 });
  });
});
