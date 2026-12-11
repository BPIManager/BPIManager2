import { describe, expect, it, vi } from "vitest";

const v = (share: number, strength: number, isMain = true) => ({ share, strength, average: strength, isMain });
const h = vi.hoisted(() => ({ profiles: new Map() }));
const song = (songId: number, difficultyLevel = 12) => ({ songId, title: `曲${songId}`, difficulty: "ANOTHER", difficultyLevel, notes: 1000, bpm: "150", textage: null });

vi.mock("@/lib/db/domains/songs/search", () => ({ songSearchRepo: { getSongList: async () => [song(1), song(2), song(3), song(4), song(5), song(6, 11)] } }));
vi.mock("@/lib/songElements/profiles", async (original) => ({ ...(await original<object>()), getElementProfiles: async () => h.profiles }));
vi.mock("@/lib/db/domains/allSongs", () => ({ allSongsRepo: {} }));
vi.mock("@/lib/db/domains/chartElements", () => ({ chartElementsRepo: {} }));

import { countSimilarGroups, findSimilarSongs } from "@/lib/songElements/similar";

h.profiles = new Map(
  Object.entries({
    曲1: { scratch: v(0.3, 95), trill: v(0.4, 95) },
    曲2: { scratch: v(0.3, 95), trill: v(0.4, 94) },
    曲3: { scratch: v(0.3, 95), trill: v(0.3, 80, false) },
    曲4: { scratch: v(0.3, 90, false), trill: v(0.4, 90, false) },
    曲5: { chord: v(0.9, 95) },
    曲6: { scratch: v(0.3, 95), trill: v(0.4, 95) },
  }).map(([title, values]) => [`${title}___ANOTHER`, values]),
);

describe("似ている曲の要素ごとの一覧", () => {
  it("元の曲で割合が大きい要素の順に数え、共通する要素のない曲は最後にする", async () => {
    expect(await countSimilarGroups(1, "34")).toEqual([{ group: "trill", count: 1 }, { group: "scratch", count: 2 }, { group: "other", count: 1 }]);
    expect(await countSimilarGroups(99, "34")).toEqual([]);
  });

  it("要素を指定すると、その要素が共通する曲だけを返す", async () => {
    const ids = async (group: "trill" | "scratch" | "other") => (await findSimilarSongs(1, "34", { group })).map((s) => s.songId);
    expect(await ids("trill")).toEqual([2]);
    expect((await ids("scratch")).sort()).toEqual([2, 3]);
    expect(await ids("other")).toEqual([4]);
  });
});
