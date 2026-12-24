import { describe, expect, it } from "vitest";
import { bestSongIndex, toShareCardSong } from "@/utils/share/shareCardInput";
import type { BatchDetailItem } from "@/types/logs/batchDetail";

const song = (over: Partial<BatchDetailItem> = {}): BatchDetailItem =>
  ({
    title: "quasar",
    difficulty: "ANOTHER",
    difficultyLevel: 12,
    current: { exScore: 2598, bpi: 40.91, clearState: "HARD CLEAR" },
    previous: { exScore: 2571, bpi: 37.45, clearState: "CLEAR" },
    ...over,
  }) as BatchDetailItem;

describe("toShareCardSong", () => {
  it("前の記録との差を出し、ANOTHER 以外は曲名に譜面の印を付ける", () => {
    expect(toShareCardSong(song())).toMatchObject({
      title: "quasar",
      chart: "☆12 ANOTHER",
      exDiff: 27,
      prevBpi: 37.45,
    });
    expect(toShareCardSong(song({ difficulty: "LEGGENDARIA" })).title).toBe(
      "quasar [L]",
    );
  });

  it("初めての記録は差を null にする", () => {
    expect(toShareCardSong(song({ previous: null }))).toMatchObject({
      exDiff: null,
      prevBpi: null,
    });
  });
});

describe("bestSongIndex", () => {
  const card = (bpi: number, prevBpi: number | null) => ({
    ...toShareCardSong(song()),
    bpi,
    prevBpi,
  });

  it("いちばん伸びた曲を選び、初めての曲は BPI が高くても選ばない", () => {
    expect(bestSongIndex([card(80, null), card(40, 38), card(30, 20)])).toBe(2);
  });

  it("全曲が初めてなら BPI がいちばん高い曲を選ぶ", () => {
    expect(bestSongIndex([card(20, null), card(50, null)])).toBe(1);
  });
});
