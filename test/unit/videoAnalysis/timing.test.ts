import { describe, expect, it } from "vitest";
import { calibrateOffset, estimateDelta, formatDelta, judgeWindow, type TimingClue } from "@/lib/videoAnalysis/analysis/timing";

const F = 1000 / 60;

describe("判定の範囲", () => {
  it("PGREAT は ±1 フレーム、GREAT の FAST は -2〜-1 フレーム、SLOW は +1〜+2 フレーム", () => {
    expect(judgeWindow("pg", null)).toEqual([[-F, F]]);
    expect(judgeWindow("gr", "fast")).toEqual([[-2 * F, -F]]);
    expect(judgeWindow("gr", "slow")).toEqual([[F, 2 * F]]);
    expect(judgeWindow("bd", null)).toBeNull();
  });

  it("FAST/SLOW が決まらない GREAT は、PGREAT の範囲を除いた早い側か遅い側", () => {
    expect(judgeWindow("gr", "?")).toEqual([
      [-2 * F, -F],
      [F, 2 * F],
    ]);
    // 映像のフレームでは -14〜+3ms の間に押している → PGREAT の範囲ではなく、早い側の端（-1 フレーム）
    expect(estimateDelta({ shown: 3, window: judgeWindow("gr", "?") }, 0, F)).toBeCloseTo(-F, 6);
  });
});

describe("押した時刻のずれ", () => {
  it("PGREAT は ±1 フレームに、黄 GREAT はその外に収まる（映像のフレームの幅と判定の範囲の重なり）", () => {
    // 判定表が増えたのは、時差を引いて +10ms のフレーム（押したのは -6.7〜+10ms の間）
    expect(Math.abs(estimateDelta({ shown: 10, window: judgeWindow("pg", null) }, 0, F))).toBeLessThanOrEqual(F);
    const slow = estimateDelta({ shown: 10, window: judgeWindow("gr", "slow") }, 0, F);
    expect(slow).toBeGreaterThanOrEqual(F);
    expect(slow).toBeLessThanOrEqual(2 * F);
  });

  it("時差は、判定の範囲と食い違うノーツが最も少なくなる値に合わせる（プレイヤーの早い・遅いの癖は消さない）", () => {
    // 本当の時差は 100ms。押したずれは PGREAT が -10〜+10、黄 GREAT（SLOW）が +20〜+30 で、全体に遅め
    const truth = 100;
    const press = [-10, -5, 0, 5, 10, 20, 25, 30, 22, 28];
    const clues: TimingClue[] = press.map((d, i) => ({
      // 判定表が増えるのは、押した時刻の次のフレーム（フレームの時刻は 16.67ms 刻み）
      shown: Math.ceil((d + truth) / F) * F,
      window: judgeWindow(i < 5 ? "pg" : "gr", i < 5 ? null : "slow"),
    }));
    const offset = calibrateOffset(clues, 112, F);
    expect(Math.abs(offset - truth)).toBeLessThan(F);
    for (const [i, c] of clues.entries()) {
      const d = estimateDelta(c, offset, F);
      if (i < 5) expect(Math.abs(d)).toBeLessThanOrEqual(F);
      else expect(d).toBeGreaterThanOrEqual(F);
    }
  });
});

describe("formatDelta", () => {
  const words = { approx: "約{ms}" };
  it("ずれを 1ms 単位に丸めて「約」を付ける", () => {
    expect(formatDelta("pg", 3.4, words)).toBe("約+3ms");
    expect(formatDelta("gr", -23.4, words)).toBe("約-23ms");
    expect(formatDelta("pg", 0.2, words)).toBe("約±0ms");
  });
  it("見逃し POOR は出さない", () => {
    expect(formatDelta("poor", 40, words)).toBe("");
  });
});
