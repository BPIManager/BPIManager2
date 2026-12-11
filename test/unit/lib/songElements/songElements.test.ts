import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));
vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: {} }));
const getPracticeSongs = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/aggregates/songElements", () => ({ songElementsRepo: { getPracticeSongs } }));

import { findPracticeForSong, focusElements, isEasier } from "@/lib/songElements/practice";
import { hasTendency, toSongElements } from "@/lib/songElements/profiles";
import { rankSimilar } from "@/lib/songElements/similar";

const v = (share: number, strength = 50, isMain = false) => ({ share, strength, average: strength, isMain });

describe("hasTendency", () => {
  it("主な要素か、上位 10% に入り割合も 1 割以上なら、その要素の曲として数える", () => {
    expect(hasTendency(v(0.05, 10, true))).toBe(true);
    expect(hasTendency(v(0.1, 90))).toBe(true);
    expect(hasTendency(v(0.09, 95))).toBe(false);
    expect(hasTendency(v(0.5, 89))).toBe(false);
    expect(hasTendency(undefined)).toBe(false);
  });
});

describe("toSongElements", () => {
  it("解析していない譜面は null、ない要素は 0 にする", () => {
    expect(toSongElements(undefined)).toBeNull();
    expect(toSongElements({ jack: v(0.12345) })).toMatchObject({ jack: 0.123, scratch: 0 });
  });
});

describe("rankSimilar", () => {
  const charts = new Map([
    [1, { scratch: v(0.4, 95, true) }],
    [2, { scratch: v(0.35, 92, true) }],
    [3, { scratch: v(0.3, 90) }],
    [4, { jack: v(0.4, 95, true) }],
    [5, { chord: v(0.4, 95, true) }],
  ]);

  it("要素の出方が近い順に並べ、似ていない曲は出さない", () => {
    expect(rankSimilar(1, charts).map((s) => s.songId)).toEqual([2, 3]);
  });

  it("主な要素が共通する曲を、より似ているとみなす", () => {
    const [first, second] = rankSimilar(1, charts);
    expect(first).toMatchObject({ songId: 2, confident: true, common: ["scratch"] });
    expect(second.common).toEqual([]);
    expect(first.similarity).toBeGreaterThan(1);
  });

  it("解析していない譜面には似ている曲がない", () => {
    expect(rankSimilar(9, charts)).toEqual([]);
  });
});

describe("練習曲", () => {
  it("主な要素を割合の大きい順に選ぶ。なければ割合が大きい 2 つを選ぶ", () => {
    expect(focusElements({ jack: v(0.1, 50, true), scratch: v(0.3, 50, true), chord: v(0.5) })).toEqual(["scratch", "jack"]);
    expect(focusElements({ jack: v(0.1), scratch: v(0.3), chord: v(0.5) })).toEqual(["chord", "scratch"]);
  });

  const base = { title: "base", difficulty: "ANOTHER", difficultyLevel: 12 };
  const song = (songId: number, difficultyLevel: number, strength = 90) => ({ songId, title: `t${songId}`, difficulty: "ANOTHER", difficultyLevel, strength });

  it("レベルごとに 3 曲まで、同じ曲は 1 度だけ出す", async () => {
    getPracticeSongs.mockImplementation(async ({ levels: [level] }: { levels: number[] }) => (level === 12 ? [] : [0, 1, 2, 3, 4].map((n) => song(level * 10 + n, level, 99 - n))));
    const groups = await findPracticeForSong(base, { jack: v(0.1, 50, true), scratch: v(0.3, 50, true) }, new Map());
    expect(groups.map((g) => [g.element, g.songs.map((s) => s.songId)])).toEqual([
      ["scratch", [110, 111, 112, 100, 101, 102]],
      ["jack", [113, 114, 103, 104]],
    ]);
  });

  it("同じレベルからは、対象の要素が元の譜面より弱い曲だけを出す", async () => {
    getPracticeSongs.mockImplementation(async ({ levels: [level] }: { levels: number[] }) => (level === 12 ? [{ ...song(1, 12), title: "base" }, song(2, 12), song(3, 12), song(4, 12)] : []));
    const profiles = new Map([
      ["base___ANOTHER", { jack: v(0.3, 90, true) }],
      ["t2___ANOTHER", { jack: v(0.4, 80, true) }],
      ["t3___ANOTHER", { jack: v(0.2, 95, true) }],
      ["t4___ANOTHER", { jack: v(0.2, 85, true) }],
    ]);
    const [group] = await findPracticeForSong(base, { jack: v(0.3, 90, true) }, profiles);
    expect(getPracticeSongs).toHaveBeenCalledWith(expect.objectContaining({ element: "jack", levels: [12], maxStrength: 90 }));
    expect(group.songs.map((s) => s.songId)).toEqual([4]);
  });

  it("対象の要素が 1 つでも元の譜面より強ければ、簡単な曲とみなさない", () => {
    const self = { jack: v(0.3, 90), scratch: v(0.3, 90) };
    expect(isEasier(["jack", "scratch"], { jack: v(0.2, 80), scratch: v(0.2, 95) }, self)).toBe(false);
    expect(isEasier(["jack", "scratch"], { jack: v(0.2, 80) }, self)).toBe(true);
  });
});
