import { beforeEach, describe, expect, it, vi } from "vitest";

const getSongList = vi.hoisted(() => vi.fn());
const getRatiosOfAllSongs = vi.hoisted(() => vi.fn());
const getAll = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: { getSongList } }));
vi.mock("@/lib/db/domains/songPatterns", () => ({ songPatternsRepo: { getRatiosOfAllSongs } }));
vi.mock("@/lib/db/domains/songOptionBreakdowns", () => ({ songOptionBreakdownsRepo: { getAll } }));

import { OPTION_PATTERNS } from "@/lib/tickets/playOptions";
import { clearRecommendedSongs, findRecommendedSongs, recommendationOf, type OptionData } from "@/lib/tickets/recommendedSongs";

const NORMAL = "1234567";
const MIRROR = "7654321";
const NONE = { handStreak: 0, sameHandChord: 0, scratchHand: 0, bssHand: 0, chargeHand: 0, trill67: 0 };
type Row = typeof NONE;

/** 指定しない並びは、5040 通りのちょうど真ん中で、内訳はすべて 0 */
const dataOf = (ratios: Record<string, number>, inner: Record<string, Partial<Row>> | null = {}, sd = 1): OptionData => ({
  topRatios: new Map(OPTION_PATTERNS.map((p) => [p, ratios[p] ?? 0.5])),
  breakdowns: inner && new Map(OPTION_PATTERNS.map((p) => [p, { ...NONE, ...inner[p] }])),
  sd: inner && sd,
});

describe("recommendationOf", () => {
  const normalIsBest = dataOf({ [NORMAL]: 0.001 }, { [NORMAL]: { handStreak: 12, trill67: 3, sameHandChord: 2, scratchHand: -1 }, [MIRROR]: { handStreak: -4 } }, 5);

  it("すすめるオプションなら、次に良いオプションとの差と、良い所を大きい順に 2 つ返す", () => {
    const rec = recommendationOf(normalIsBest, "正規", "1P")!;
    // 次に良いのは RANDOM（3 回引いたうちの最良 = 標準偏差 5 × 0.84）
    expect(rec.gain).toBeCloseTo(16 - 5 * 0.84);
    expect(rec.reasons).toEqual([{ rule: "handStreak", ex: 12 }, { rule: "trill67", ex: 3 }]);
    expect(rec.ties).toEqual([]);
  });

  it("すすめないオプションでは null を返す。2P では正規と MIRROR が入れ替わる", () => {
    expect(recommendationOf(normalIsBest, "MIRROR", "1P")).toBeNull();
    expect(recommendationOf(normalIsBest, "RANDOM", "1P")).toBeNull();
    expect(recommendationOf(normalIsBest, "正規", "2P")).toBeNull();
    expect(recommendationOf(normalIsBest, "MIRROR", "2P")?.reasons[0]).toEqual({ rule: "handStreak", ex: 12 });
  });

  it("RANDOM の理由は、正規・MIRROR の悪い所の平均", () => {
    const data = dataOf({ [NORMAL]: 0.95, [MIRROR]: 0.9 }, { [NORMAL]: { handStreak: -10, trill67: 4 }, [MIRROR]: { handStreak: -6, sameHandChord: -4 } }, 5);
    expect(recommendationOf(data, "RANDOM", "1P")!.reasons).toEqual([{ rule: "handStreak", ex: -8 }, { rule: "sameHandChord", ex: -2 }]);
  });

  it("同じくらいのオプションがあれば ties に入れ、差はそれ以外と比べる", () => {
    const data = dataOf({ [NORMAL]: 0.01, [MIRROR]: 0.02 }, { [NORMAL]: { handStreak: 10 }, [MIRROR]: { handStreak: 9 } }, 5);
    const rec = recommendationOf(data, "正規", "1P")!;
    expect(rec.ties).toEqual(["MIRROR"]);
    expect(rec.gain).toBeCloseTo(10 - 5 * 0.84);
  });

  it("点の内訳がまだない譜面でも、差と理由なしで返す", () => {
    expect(recommendationOf(dataOf({ [NORMAL]: 0.001 }, null), "正規", "1P")).toMatchObject({ gain: null, reasons: [] });
  });
});

describe("findRecommendedSongs", () => {
  const song = (songId: number, title: string, difficulty = "ANOTHER", difficultyLevel = 12) => ({ songId, title, difficulty, difficultyLevel, notes: 1000, bpm: "150", textage: "12/a.html" });
  /** songPatterns と songOptionBreakdowns の行。z は 点の合計 ÷ 標準偏差 */
  const add = (songId: number, best: string, ratio: number, ex: number, withBreakdowns = true) => {
    for (const pattern of OPTION_PATTERNS) {
      ratios.push({ songId, pattern, topRatio: pattern === best ? ratio : 0.5, z: pattern === best ? ex / 5 : 0 });
      if (withBreakdowns) breakdowns.push({ songId, pattern, ...NONE, handStreak: pattern === best ? ex : 0 });
    }
  };
  let ratios: object[] = [];
  let breakdowns: object[] = [];
  const find = (over: Partial<Parameters<typeof findRecommendedSongs>[0]> = {}) => findRecommendedSongs({ option: "正規", side: "1P", levels: [12], difficulties: [], ...over });

  beforeEach(() => {
    vi.clearAllMocks();
    clearRecommendedSongs();
    ratios = [];
    breakdowns = [];
    getSongList.mockResolvedValue([song(1, "small"), song(2, "big"), song(3, "mirror"), song(4, "eleven", "HYPER", 11), song(5, "no-breakdown"), song(6, "no-patterns"), song(7, "GRID KNIGHT", "LEGGENDARIA"), song(8, "INORI")]);
    add(1, NORMAL, 0.02, 8);
    add(2, NORMAL, 0.01, 20);
    add(3, MIRROR, 0.01, 20);
    add(4, NORMAL, 0.01, 30);
    add(5, NORMAL, 0.001, 15, false);
    getRatiosOfAllSongs.mockResolvedValue(ratios);
    getAll.mockResolvedValue(breakdowns);
  });

  it("選んだレベル・難易度から、EX の差の大きい順に返し、内訳のない譜面は後ろにする", async () => {
    expect((await find()).map((s) => [s.title, s.gain === null ? null : Math.round(s.gain * 10) / 10])).toEqual([["big", 15.8], ["small", 3.8], ["no-breakdown", null]]);
    expect((await find({ levels: [11, 12] })).map((s) => s.title)).toEqual(["eleven", "big", "small", "no-breakdown"]);
    expect((await find({ levels: [11, 12], difficulties: ["HYPER"] })).map((s) => s.title)).toEqual(["eleven"]);
    expect((await find({ option: "MIRROR" })).map((s) => s.title)).toEqual(["mirror"]);
  });

  it("S-RANDOM は難易度表の段階順に、段階・細かい打鍵の数・皿の割合を付けて返す", async () => {
    const found = await find({ option: "S-RANDOM" });
    expect(found.map((s) => [s.title, s.sRandom])).toEqual([
      ["INORI", { tier: "B", bursts: 0, scratch: 1.9 }],
      ["GRID KNIGHT", { tier: "C", bursts: 0, scratch: 3.7 }],
    ]);
  });

  it("DB は最初の 1 回だけ読む", async () => {
    await find();
    await find({ option: "RANDOM", side: "2P" });
    expect(getSongList).toHaveBeenCalledTimes(1);
    expect(getAll).toHaveBeenCalledTimes(1);
  });
});
