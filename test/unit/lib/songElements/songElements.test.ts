import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));
vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: {} }));
const getPracticeSongs = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/aggregates/songElements", () => ({ songElementsRepo: { getPracticeSongs } }));

import { focusElements, findPracticeForSong } from "@/lib/songElements/practice";
import { hasTendency, toSongElements } from "@/lib/songElements/profiles";
import { elementDistance } from "@/lib/songElements/similar";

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

describe("elementDistance", () => {
  it("同じなら 0、要素が違うほど大きい", () => {
    const a = { scratch: v(0.4) };
    expect(elementDistance(a, a)).toBe(0);
    expect(elementDistance(a, { scratch: v(0.3) })).toBeLessThan(elementDistance(a, { jack: v(0.4) }));
  });
});

describe("練習曲", () => {
  it("主な要素を割合の大きい順に選ぶ。なければ割合が大きい 2 つを選ぶ", () => {
    expect(focusElements({ jack: v(0.1, 50, true), scratch: v(0.3, 50, true), chord: v(0.5) })).toEqual(["scratch", "jack"]);
    expect(focusElements({ jack: v(0.1), scratch: v(0.3), chord: v(0.5) })).toEqual(["chord", "scratch"]);
  });

  it("低いレベルから選び、同じ曲は 1 度だけ出す", async () => {
    const song = (songId: number, strength: number) => ({ songId, title: `t${songId}`, difficulty: "ANOTHER", strength });
    getPracticeSongs.mockResolvedValue([song(1, 99), song(2, 98), song(3, 97), song(4, 96), song(5, 95)]);
    const groups = await findPracticeForSong(12, { jack: v(0.1, 50, true), scratch: v(0.3, 50, true) }, new Map());
    expect(getPracticeSongs).toHaveBeenCalledWith(expect.objectContaining({ element: "scratch", levels: [10, 11] }));
    expect(groups.map((g) => [g.element, g.songs.map((s) => s.songId)])).toEqual([
      ["scratch", [1, 2, 3, 4]],
      ["jack", [5]],
    ]);
  });
});
