import { describe, expect, it } from "vitest";
import { segmentUnit } from "@/utils/chart/segmentUnit";

describe("segmentUnit", () => {
  it.each([
    [1, 1],
    [12, 1],
    [13, 2],
    [60, 5],
    [214, 20],
    [1200, 100],
  ])("最大 %i 曲なら 1 目盛り %i 曲にする", (max, unit) => {
    expect(segmentUnit(max)).toBe(unit);
  });
});
