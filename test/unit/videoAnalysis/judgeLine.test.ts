import { describe, expect, it } from "vitest";
import { findLaneTop } from "@/lib/videoAnalysis/layout/judgeLine";
import { MOTION_H, MOTION_W } from "@/lib/videoAnalysis/layout/bga";
import { PROFILES } from "@/lib/videoAnalysis/video/profiles";

/** 上から cover 行がカバー（揺れ 5）、その下がレーン（揺れ 20）の MotionMap.std() */
const motion = (cover: number) => {
  const std = new Float32Array(MOTION_W * MOTION_H);
  for (let r = 0; r < MOTION_H; r++) std.fill(r < cover ? 5 : 20, r * MOTION_W, (r + 1) * MOTION_W);
  return std;
};

describe("レーンカバーの下端", () => {
  const p = PROFILES["1p-standard"];
  const t = { s: 1, dx: 0, dy: 0 };

  it("カバーが探す範囲の一部なら、その下端", () => {
    expect(findLaneTop(motion(17), p, t, 1920, 1080, 718)).toBeCloseTo(170);
  });

  it("カバーが探す範囲の半分を超えても、カバーの揺れを基準にしない", () => {
    // 判定ライン 718 までの 72 行のうち、上の 40 行がカバー
    expect(findLaneTop(motion(40), p, t, 1920, 1080, 718)).toBeCloseTo(400);
  });

  it("カバーが無ければ 0", () => {
    expect(findLaneTop(motion(0), p, t, 1920, 1080, 718)).toBe(0);
  });
});
