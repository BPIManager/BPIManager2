import { describe, expect, it } from "vitest";
import { rankSpan } from "@/utils/songs/rankSpan";

describe("rankSpan", () => {
  it("ランクの境界ちょうどは 0、次の境界に近いほど 1 に近づく", () => {
    // 理論値 1800: AA は 1400、AAA は 1600
    expect(rankSpan(1400, 1800).ratio).toBeCloseTo(0);
    expect(rankSpan(1500, 1800).ratio).toBeCloseTo(0.5);
    expect(rankSpan(1599, 1800).ratio).toBeGreaterThan(0.95);
  });

  it("AAA 以上は理論値までを 1 区間にする", () => {
    expect(rankSpan(1600, 1800).ratio).toBeCloseTo(0);
    expect(rankSpan(1700, 1800).ratio).toBeCloseTo(0.5);
    expect(rankSpan(1800, 1800).ratio).toBeCloseTo(1);
  });
});
