import { describe, expect, it } from "vitest";
import { BpiCalculator } from "@/lib/bpi";
import {
  nextBpiTarget,
  nextTargetOf,
  type NextTargetMode,
} from "@/utils/songs/nextTarget";

const song = {
  notes: 1500,
  kaidenAvg: 2600,
  wrScore: 2950,
  coef: null,
  mu: -6.5,
  sigma: 0.45,
  residualVar: null,
};
const noBpi = { ...song, mu: null, sigma: null };
const max = song.notes * 2;
const setting = (mode: NextTargetMode, bpi = 50, rate = 95) => ({
  mode,
  bpi,
  rate,
});

describe("nextBpiTarget", () => {
  it.each([
    [45, 50],
    [50, 60],
    [49.99, 50],
    [-5, 0],
    [-15, -10],
  ])("BPI %d の次は %d", (bpi, next) => {
    expect(nextBpiTarget(bpi)).toBe(next);
    expect(Object.is(nextBpiTarget(bpi), -0)).toBe(false);
  });
});

describe("nextTargetOf", () => {
  it("次の BPI: 不足分を足すと、ちょうど次の刻みに届く", () => {
    const ex = BpiCalculator.calcFromBPI(45, song)!;
    const bpi = BpiCalculator.calc(ex, song)!;
    const target = nextTargetOf(ex, bpi, song, setting("bpi"));
    expect(target.label).toBe("BPI50");
    const at = (score: number) => BpiCalculator.calc(score, song)!;
    expect(at(ex + target.shortage)).toBeGreaterThanOrEqual(50);
    expect(at(ex + target.shortage - 1)).toBeLessThan(50);
    expect(target.ratio).toBeGreaterThan(0);
    expect(target.ratio).toBeLessThan(1);
  });

  it("次の BPI: 棒は点数の割合。高い BPI ほど 1 あたりの点数が少ないので、BPI25 は半分より右になる", () => {
    const at = (bpi: number) => BpiCalculator.calcFromBPI(bpi, song)!;
    expect(at(30) - at(25)).toBeLessThan(at(25) - at(20));
    const { ratio } = nextTargetOf(at(25), 25, song, setting("bpi"));
    expect(ratio).toBeCloseTo((at(25) - at(20)) / (at(30) - at(20)));
    expect(ratio).toBeGreaterThan(0.5);
  });

  it("次の BPI: 理論値では不足が無く、棒が埋まる", () => {
    const bpi = BpiCalculator.calc(max, song)!;
    expect(nextTargetOf(max, bpi, song, setting("bpi"))).toEqual({
      label: "MAX",
      shortage: 0,
      ratio: 1,
    });
  });

  it("次の DJ LEVEL: AAA の次は MAX-、MAX- の次は MAX", () => {
    const at = (ex: number) => nextTargetOf(ex, null, song, setting("rank"));
    expect(at(2500)).toMatchObject({ label: "AAA", shortage: 167 });
    expect(at(2700)).toMatchObject({ label: "MAX-", shortage: 134 });
    expect(at(2900)).toMatchObject({ label: "MAX", shortage: 100 });
    expect(at(max)).toEqual({ label: "MAX", shortage: 0, ratio: 1 });
  });

  it("決めた BPI: 超えたら負の不足分になり、棒が埋まる", () => {
    const to = BpiCalculator.calcFromBPI(50, song)!;
    expect(nextTargetOf(to - 10, 40, song, setting("customBpi"))).toMatchObject(
      { label: "BPI50", shortage: 10 },
    );
    expect(nextTargetOf(to + 5, 55, song, setting("customBpi"))).toEqual({
      label: "BPI50",
      shortage: -5,
      ratio: 1,
    });
  });

  it("決めたスコアレート: 端数は切り上げた点を目標にする", () => {
    const s = setting("customRate", 50, 92.55);
    expect(nextTargetOf(2700, 30, song, s)).toMatchObject({
      label: "92.55%",
      shortage: 77,
    });
    expect(nextTargetOf(0, null, song, s).ratio).toBe(0);
  });

  it.each(["bpi", "customBpi"] as const)(
    "BPI を計算できない譜面で %s を選んでいるときは、次の DJ LEVEL にする",
    (mode) => {
      expect(nextTargetOf(2500, null, noBpi, setting(mode)).label).toBe("AAA");
    },
  );
});
