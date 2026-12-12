import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));
vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: {} }));
const profilesRef = vi.hoisted(() => ({ value: new Map() }));
vi.mock("@/lib/songElements/profiles", async (original) => ({ ...(await original<object>()), getElementProfiles: async () => profilesRef.value }));
const getPracticeSongs = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/aggregates/songElements", () => ({ songElementsRepo: { getPracticeSongs } }));

import { isEasier, tendencyWeight } from "@/lib/songElements/emphasis";
import { findPracticeForSong, findPracticeSongs, focusElements } from "@/lib/songElements/practice";
import { toSongElements } from "@/lib/songElements/profiles";
import { rankSimilar } from "@/lib/songElements/similar";

const v = (share: number, strength = 50, isMain = false, scale = 1) => ({ share, strength, average: strength, scale, isMain });

describe("tendencyWeight", () => {
  it("順位が頭打ちの曲どうしは、上位 10% の値に対する倍率が大きいほど重い", () => {
    const loud = tendencyWeight({ chord: v(0.3, 100, false, 4), density: v(0.3, 95), scratch: v(0.3, 95) }, "chord");
    const plain = tendencyWeight({ chord: v(0.3, 100, false, 1.2) }, "chord");
    expect(loud).toBeGreaterThan(plain);
  });
  it("曲の中で重要で、全曲の中でも強い要素だけを数え、際立つほど重くする", () => {
    const only = tendencyWeight({ jack: v(0.2, 95), chord: v(0.2, 50) }, "jack");
    const mixed = tendencyWeight({ jack: v(0.2, 95), chord: v(0.2, 95), scratch: v(0.2, 95) }, "jack");
    expect(mixed).toBeGreaterThanOrEqual(1);
    expect(only).toBeGreaterThan(mixed);
    // 曲の中では一番でも全曲の中では弱い、全曲の中では強いがほかの要素に埋もれる、一瞬しか出ない
    expect(tendencyWeight({ jack: v(0.2, 50) }, "jack")).toBe(0);
    expect(tendencyWeight(Object.fromEntries(["jack", "chord", "scratch", "trill", "stairs", "zure", "delay", "gachi", "charge"].map((e) => [e, v(0.2, e === "jack" ? 85 : 99)])), "jack")).toBe(0);
    expect(tendencyWeight({ jack: v(0.03, 95) }, "jack")).toBe(0);
    expect(tendencyWeight(undefined, "jack")).toBe(0);
  });
  it("山がなくても曲全体に強く出る要素は、平均の位置で強いとみなす", () => {
    const base = { scratch: { ...v(0.85, 90), average: 98 }, trill: v(0.13, 80) };
    const sustained = tendencyWeight({ ...base, scratchMix: { ...v(0.79, 59), average: 100 } }, "scratchMix");
    const peaky = tendencyWeight({ ...base, scratchMix: { ...v(0.2, 59), average: 100 } }, "scratchMix");
    expect(sustained).toBeGreaterThan(peaky);
  });
  it("ほとんど出ない高速乱打・中速乱打は、ほかの要素の重みを下げない", () => {
    const base = { scratchMix: v(0.3, 90), scratch: v(0.3, 90) };
    expect(tendencyWeight({ ...base, midSpeed: v(0, 90), speed: v(0, 90) }, "scratchMix")).toBe(tendencyWeight(base, "scratchMix"));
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
  const song = (songId: number, difficultyLevel: number) => ({ songId, title: `t${songId}`, difficulty: "ANOTHER", difficultyLevel });

  const key = (n: number) => `t${n}___ANOTHER`;

  it("レベルごとに 3 曲まで、同じ曲は 1 度だけ出す", async () => {
    const songs = [10, 11].flatMap((level) => [0, 1, 2, 3, 4].map((n) => song(level * 10 + n, level)));
    getPracticeSongs.mockResolvedValue(songs);
    const profiles = new Map(songs.map((s) => [key(s.songId), { scratch: v(0.2, 90 - (s.songId % 10)), jack: v(0.2, 90 - (s.songId % 10)) }]));
    const groups = await findPracticeForSong(base, { jack: v(0.1, 50, true), scratch: v(0.3, 50, true) }, profiles);
    expect(groups.map((g) => [g.element, g.songs.map((s) => s.songId)])).toEqual([
      ["scratch", [110, 111, 112, 100, 101, 102]],
      ["jack", [113, 114, 103, 104]],
    ]);
  });

  it("同じレベルからは、その要素も全体も元の譜面より簡単な曲だけを出す", async () => {
    getPracticeSongs.mockResolvedValue([{ ...song(1, 12), title: "base" }, song(2, 12), song(3, 12), song(4, 12)]);
    const profiles = new Map([
      ["base___ANOTHER", { jack: v(0.3, 90, true) }],
      [key(2), { jack: v(0.2, 95) }],
      [key(3), { jack: v(0.2, 85), chord: v(0.2, 95) }],
      [key(4), { jack: v(0.2, 85) }],
    ]);
    const [group] = await findPracticeForSong(base, { jack: v(0.3, 90, true) }, profiles);
    expect(group.songs.map((s) => s.songId)).toEqual([4]);
    expect(isEasier("jack", { jack: v(0.2, 85) }, { jack: v(0.3, 90) })).toBe(true);
  });

  it("ほかの要素のほうが難しい曲より、その要素に絞られた曲を先に出す", async () => {
    getPracticeSongs.mockResolvedValue([song(1, 11), song(2, 11), song(3, 11)]);
    profilesRef.value = new Map([
      [key(1), { jack: v(0.3, 95), scratch: v(0.3, 99), chord: v(0.3, 99) }],
      [key(2), { jack: v(0.2, 80), scratch: v(0.1, 20) }],
      [key(3), { jack: v(0.02, 95) }],
    ]);
    expect((await findPracticeSongs("jack", [11], 10)).map((s) => s.songId)).toEqual([2, 1]);
  });
});
