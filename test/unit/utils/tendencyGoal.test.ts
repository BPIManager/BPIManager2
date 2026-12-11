import { describe, expect, it } from "vitest";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import type { TendencySong } from "@/types/stats/elementTendency";
import { goalCandidates, keepGoalOrigin, mergeGoalTargets } from "@/utils/goals/tendencyGoal";

const song = (songId: number, exScore: number | null, to: number | null, share = 0.2) => ({ songId, exScore, share, predicted: to === null ? null : { exScore: to, low: 0, high: 0, bpi: null } }) as TendencySong;

describe("goalCandidates", () => {
  it("予想に届いていない曲を、伸びしろが大きい順に出す。未プレーは最後に要素が強い順", () => {
    const list = goalCandidates([song(1, null, 900, 0.1), song(2, 1000, 1010), song(3, 1000, 1200), song(4, 1000, 1000), song(5, 1000, 900), song(6, 1000, null), song(7, null, 900, 0.5)]);
    expect(list.map((c) => [c.songId, c.gain])).toEqual([
      [3, 200],
      [2, 10],
      [7, null],
      [1, null],
    ]);
  });
});

describe("mergeGoalTargets", () => {
  it("元の順番を保ち、両方にある曲は高いほうの目標にする", () => {
    expect(mergeGoalTargets([{ songId: 1, toExScore: 100 }, { songId: 2, toExScore: 300 }], [{ songId: 2, toExScore: 200 }, { songId: 1, toExScore: 150 }, { songId: 3, toExScore: 50 }])).toEqual([
      { songId: 1, toExScore: 150 },
      { songId: 2, toExScore: 300 },
      { songId: 3, toExScore: 50 },
    ]);
  });
});

describe("keepGoalOrigin", () => {
  it("元からあった曲は、作成時のスコアのまま残す", () => {
    const step = (songId: number, fromExScore: number, toExScore: number) => ({ songId, fromExScore, fromBpi: fromExScore / 10, toExScore, exScoreGap: toExScore - fromExScore, isUnplayed: false });
    const before = { steps: [step(1, 100, 200)], currentTotalBpi: 10 } as unknown as OptimizationResult;
    const after = { steps: [step(1, 150, 250), step(2, 50, 90)], currentTotalBpi: 12, targetTotalBpi: 20 } as unknown as OptimizationResult;
    expect(keepGoalOrigin(after, before)).toMatchObject({ currentTotalBpi: 10, targetTotalBpi: 20, steps: [{ songId: 1, fromExScore: 100, fromBpi: 10, exScoreGap: 150 }, { songId: 2, fromExScore: 50 }] });
  });
});
