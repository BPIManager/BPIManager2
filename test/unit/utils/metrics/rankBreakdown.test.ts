import { describe, expect, it } from "vitest";
import { rankBreakdown } from "@/utils/metrics/rankBreakdown";
import type { AAATableItem } from "@/types/metrics/aaa";

const MAX = 1800;
const item = (exScore: number, custom?: number): AAATableItem => {
  const target = (score: number) => ({
    exScore: score,
    targetBpi: 0,
    diff: exScore - score,
  });
  return {
    songId: exScore,
    title: "",
    difficulty: "ANOTHER",
    releasedVersion: 30,
    notes: MAX / 2,
    maxScore: MAX,
    radarTop: null,
    targets: {
      aaa: target(1600),
      maxMinus: target(1700),
      ...(custom !== undefined && { custom: target(custom) }),
    },
    user: {
      exScore,
      bpi: 0,
      isAaa: exScore >= 1600,
      isMaxMinus: exScore >= 1700,
    },
  };
};
const SCORES = [0, 900, 1100, 1200, 1399, 1400, 1599, 1600, 1699, 1700];
const summary = (...args: Parameters<typeof rankBreakdown>) =>
  rankBreakdown(...args).map(
    (e) => `${e.achieved ? "○" : "×"}${e.key} ${e.count}`,
  );

describe("rankBreakdown", () => {
  it("AAA が目標なら MAX- と AAA が達成の側に入り、B 以下と未プレイはまとめる", () => {
    expect(
      summary(
        SCORES.map((s) => item(s)),
        "aaa",
      ),
    ).toEqual([
      "○MAX- 1",
      "○AAA 2",
      "×AA 2",
      "×A 2",
      "×lower 2",
      "×unplayed 1",
    ]);
  });

  it("MAX- が目標なら AAA は未達成の側に移る", () => {
    expect(
      summary(
        [1700, 1650, 1600].map((s) => item(s)),
        "maxMinus",
      ),
    ).toEqual(["○MAX- 1", "×AAA 2"]);
  });

  it("ランクの途中を目標にすると、同じランクを達成と未達成に分ける", () => {
    expect(
      summary(
        [1690, 1660, 1610].map((s) => item(s, 1650)),
        "custom",
      ),
    ).toEqual(["○AAA 2", "×AAA 1"]);
  });
});
