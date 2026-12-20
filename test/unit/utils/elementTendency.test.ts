import { describe, expect, it } from "vitest";
import type { SongWithScore } from "@/types/songs/score";
import type { TendencySong } from "@/types/stats/elementTendency";
import { sortSongs } from "@/utils/songs/sort";
import { nextContributionSort, sortContributions, formatGap, gainOf, pickTendencySongs, toSongTendencies } from "@/utils/stats/elementTendency";

const predicted = (exScore: number) => ({ exScore, low: 0, high: 0, top: 0, bpi: exScore / 100 });
const tendencySongs = [
  { songId: 1, weight: 1, predicted: predicted(2000) },
  { songId: 2, weight: 4, predicted: predicted(1100) },
  { songId: 3, weight: 2, predicted: predicted(1500) },
  { songId: 4, weight: 3, predicted: null },
] as TendencySong[];
const songs = [
  { songId: 1, title: "未プレー", exScore: null },
  { songId: 2, title: "a", exScore: 1000 },
  { songId: 3, title: "c", exScore: 1000 },
  { songId: 4, title: "予想なし", exScore: 1200 },
  { songId: 5, title: "別の要素", exScore: 1 },
] as SongWithScore[];

describe("傾向別の一覧", () => {
  const picked = pickTendencySongs(songs, toSongTendencies(tendencySongs, "皿"));
  const order = (sortKey: "tendencyGain" | "tendencyStrength", sortOrder: "asc" | "desc") => sortSongs(picked, { sortKey, sortOrder }).map((s) => s.songId);

  it("その要素の曲だけを残す。棒は最も強い曲を 1 とする", () => {
    expect(picked.map((s) => s.songId)).toEqual([1, 2, 3, 4]);
    expect(picked.map((s) => Math.round(s.tendency!.ratio * 100))).toEqual([25, 100, 50, 75]);
  });

  it("伸びしろで並べる。未プレーと予想なしは昇順でも降順でも最後", () => {
    expect(order("tendencyGain", "desc").slice(0, 2)).toEqual([3, 2]);
    expect(order("tendencyGain", "asc").slice(0, 2)).toEqual([2, 3]);
  });

  it("要素が強い順に並べる", () => {
    expect(order("tendencyStrength", "desc")).toEqual([2, 4, 3, 1]);
  });
});

it("gainOf / formatGap", () => {
  expect(gainOf(null, predicted(100))).toBeNull();
  expect(gainOf(100, null)).toBeNull();
  expect(gainOf(1000, predicted(1100))).toBe(100);
  expect([5, 0, -5].map(formatGap)).toEqual(["+5", "0", "-5"]);
});

describe("sortContributions", () => {
  const song = (title: string, bpi: number | null, value: number | null, ratio: number) => ({ title, bpi, contribution: { value, ratio } });
  const songs = [song("B", 10, 1, 0.2), song("A", 30, 3, 0.1), song("D", null, null, 0.3), song("C", null, null, 0.4)];
  const titles = (key: "title" | "bpi" | "value" | "ratio", isDesc: boolean) => sortContributions(songs, { key, isDesc }).map((s) => s.title).join("");

  it("列ごとに並べ替え、未プレーの曲は BPI・貢献では最後に置く", () => {
    expect(titles("value", true)).toBe("ABCD");
    expect(titles("value", false)).toBe("BACD");
    expect(titles("bpi", false)).toBe("BACD");
    expect(titles("ratio", true)).toBe("CDBA");
    expect(titles("title", true)).toBe("DCBA");
  });

  it("同じ列を押すと向きが変わり、曲名は昇順から始まる", () => {
    expect(nextContributionSort({ key: "value", isDesc: true }, "value")).toEqual({ key: "value", isDesc: false });
    expect(nextContributionSort({ key: "value", isDesc: true }, "title")).toEqual({ key: "title", isDesc: false });
    expect(nextContributionSort({ key: "title", isDesc: false }, "ratio")).toEqual({ key: "ratio", isDesc: true });
  });
});
