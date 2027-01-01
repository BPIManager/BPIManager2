import { beforeEach, describe, expect, it, vi } from "vitest";
import { S_RANDOM_SONGS } from "@/constants/iidx/sRandomSongs";
import { OPTION_PATTERNS, R_RANDOM_PATTERNS } from "@/lib/tickets/playOptions";

const NORMAL = "1234567";
const MIRROR = "7654321";
const make = (normal: [number, number], mirror: [number, number], rRandom: [number, number]) => {
  const at = (p: string) => (p === NORMAL ? normal : p === MIRROR ? mirror : rRandom);
  return { ratios: new Map(OPTION_PATTERNS.map((p) => [p, at(p)[0]])), scores: new Map(OPTION_PATTERNS.map((p) => [p, at(p)[1]])) };
};
const BAD = make([0.9, -10], [0.8, -6], [0.6, -2]);
const WORSE = make([0.9, -20], [0.9, -15], [0.6, -2]);
const REGULAR = make([0.01, 12], [0.5, 0], [0.6, -2]);
const sRandom = (tier: "A" | "D") => S_RANDOM_SONGS[tier].find((s) => s.recommended)!;

vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: {
    listTextageCharts: async () => [
      { songId: 1, title: "bad", difficulty: "ANOTHER", difficultyLevel: 12 },
      { songId: 2, title: "worse", difficulty: "ANOTHER", difficultyLevel: 11 },
      { songId: 3, title: "regular", difficulty: "ANOTHER", difficultyLevel: 12 },
      { songId: 4, title: "並びのない譜面", difficulty: "ANOTHER", difficultyLevel: 12 },
      { songId: 5, ...sRandom("A"), difficultyLevel: 12 },
      { songId: 6, ...sRandom("D"), difficultyLevel: 12 },
    ],
  },
}));
const byId = new Map([[1, BAD], [2, WORSE], [3, REGULAR], [5, BAD], [6, BAD]]);
vi.mock("@/lib/db/domains/songPatterns", () => ({
  songPatternsRepo: {
    getAllTopRatios: async () => new Map([...byId].map(([id, v]) => [id, v.ratios])),
    getAllPatternScores: async () => new Map([...byId].map(([id, v]) => [id, v.scores])),
  },
}));

const { explainOptions, findSongsByOption } = await import("@/lib/tickets/optionReasons");
const ids = async (...args: Parameters<typeof findSongsByOption>) => (await findSongsByOption(...args)).map((s) => s.songId);

describe("explainOptions", () => {
  it("2P は正規と MIRROR が入れ替わる", () => {
    const p1 = explainOptions(REGULAR.ratios, REGULAR.scores, null, "1P")!;
    const p2 = explainOptions(REGULAR.ratios, REGULAR.scores, null, "2P")!;
    expect(p1).toMatchObject({ recommended: ["正規"], regular: { topPercent: 1, exGain: 12 }, mirror: { topPercent: 50, exGain: 0 } });
    expect(p2).toMatchObject({ recommended: ["MIRROR"], regular: { topPercent: 50, exGain: 0 }, mirror: { topPercent: 1, exGain: 12 } });
  });

  it("R-RANDOM は 12 通りの当たり率と、点の平均・最大を返す", () => {
    const { ratios, scores } = make([0.5, 0], [0.5, 0], [0.9, -4]);
    R_RANDOM_PATTERNS.slice(0, 3).forEach((p) => {
      ratios.set(p, 0.05);
      scores.set(p, 8);
    });
    expect(explainOptions(ratios, scores, null, "1P")!.rRandom).toEqual({ hitPercent: 25, missPercent: 75, averageExGain: -1, bestExGain: 8 });
  });

  it("並びがそろっていなければ null", () => {
    expect(explainOptions(new Map(), new Map(), null, "1P")).toBeNull();
  });
});

describe("findSongsByOption", () => {
  beforeEach(() => vi.clearAllMocks());

  it("RANDOM は正規・MIRROR のままだと損が大きい順に、推奨の譜面だけを返す", async () => {
    expect((await ids("RANDOM", "1P", [11, 12]))[0]).toBe(2);
    expect(await ids("RANDOM", "1P", [11, 12])).not.toContain(3);
    expect(await ids("RANDOM", "1P", [12])).not.toContain(2);
  });

  it("サイドに合わせて正規・MIRROR の推奨を引く", async () => {
    expect(await ids("正規", "1P", [12])).toEqual([3]);
    expect(await ids("MIRROR", "2P", [12])).toEqual([3]);
  });

  it("S-RANDOM は易しい段階から返す", async () => {
    expect(await ids("S-RANDOM", "1P", [12])).toEqual([6, 5]);
  });
});
