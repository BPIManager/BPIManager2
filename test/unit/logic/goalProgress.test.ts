import { describe, it, expect } from "vitest";
import {
  goalProgressPct,
  isAllGoalsAchieved,
  journeyPct,
  pickGoalSongs,
} from "@/utils/goals/progress";
import type { GoalSongStep } from "@/types/songs/goal";
import type { SongWithScore } from "@/types/songs/score";

const step = (over: Partial<GoalSongStep> = {}): GoalSongStep => ({
  songId: 1,
  title: "A",
  difficulty: "ANOTHER",
  order: 0,
  fromExScore: 800,
  currentExScore: 850,
  toExScore: 900,
  fromBpi: 0,
  currentBpi: 5,
  toBpi: 20,
  ...over,
});

describe("journeyPct", () => {
  it("起点から終点までの割合を 0〜100 に収めて返すこと", () => {
    expect(journeyPct(0, 5, 20)).toBe(25);
    expect(journeyPct(0, -5, 20)).toBe(0);
    expect(journeyPct(0, 30, 20)).toBe(100);
  });

  it("終点が起点以下のときは、終点に届いていれば100・届いていなければ0になること", () => {
    expect(journeyPct(20, 20, 20)).toBe(100);
    expect(journeyPct(20, 5, 10)).toBe(0);
  });
});

describe("goalProgressPct", () => {
  it("BPI空間の相対位置で出すこと", () => {
    expect(goalProgressPct(step())).toBe(25);
  });

  it("EXスコアで達成していれば BPI に関わらず100、未プレイは0になること", () => {
    expect(goalProgressPct(step({ currentExScore: 900 }))).toBe(100);
    expect(
      goalProgressPct(step({ currentExScore: null, currentBpi: null })),
    ).toBe(0);
  });
});

describe("isAllGoalsAchieved", () => {
  it("全曲達成のときだけ true、曲が無いときは false になること", () => {
    const done = step({ currentExScore: 900 });
    expect(isAllGoalsAchieved([done, done])).toBe(true);
    expect(isAllGoalsAchieved([done, step()])).toBe(false);
    expect(isAllGoalsAchieved([])).toBe(false);
  });
});

describe("pickGoalSongs", () => {
  it("目標に含まれる曲だけを残し、その曲の目標を持たせること", () => {
    const songs = [{ songId: 1 }, { songId: 2 }] as SongWithScore[];
    const target = step({ songId: 2 });
    expect(pickGoalSongs(songs, [target])).toEqual([
      { songId: 2, goal: target },
    ]);
  });
});
