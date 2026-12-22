import { describe, expect, it } from "vitest";
import { mergeBestScore } from "@/lib/scores/evaluateImprovement";

const cur = { exScore: 2000, clearState: "HARD CLEAR", missCount: 30 };

describe("mergeBestScore", () => {
  it("ランプだけ良いとき、EX は下げない", () => {
    expect(mergeBestScore({ exScore: 1950, clearState: "EX HARD CLEAR", missCount: 40 }, cur)).toEqual({
      exScore: 2000,
      clearState: "EX HARD CLEAR",
      missCount: 30,
    });
  });
  it("EX だけ良いとき、ランプは下げない", () => {
    expect(mergeBestScore({ exScore: 2100, clearState: "CLEAR", missCount: null }, cur)).toEqual({
      exScore: 2100,
      clearState: "HARD CLEAR",
      missCount: 30,
    });
  });
  it("ミスカウントは少ないほうを残す", () => {
    expect(mergeBestScore({ exScore: 1900, clearState: "CLEAR", missCount: 10 }, cur).missCount).toBe(10);
  });
  it("未プレーなら候補をそのまま使う", () => {
    expect(mergeBestScore({ exScore: 1500, clearState: "CLEAR", missCount: 5 }, undefined)).toEqual({
      exScore: 1500,
      clearState: "CLEAR",
      missCount: 5,
    });
  });
});
