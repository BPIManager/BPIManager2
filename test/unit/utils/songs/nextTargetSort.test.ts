import { describe, expect, it } from "vitest";
import type { SongWithScore } from "@/types/songs/score";
import { sortSongs } from "@/utils/songs/sort";

const song = (title: string, exScore: number | null) =>
  ({
    title,
    exScore,
    bpi: null,
    notes: 1500,
    difficultyLevel: 12,
  }) as SongWithScore;

// 理論値 3000。AAA は 2667、MAX- は 2834、95% は 2850
const songs = [
  song("未プレイ", null),
  song("あと10", 2824),
  song("理論値", 3000),
  song("あと167", 2500),
  song("あと100", 2900),
];
const titles = (
  sortOrder: "asc" | "desc",
  mode: "rank" | "customRate" = "rank",
) =>
  sortSongs(
    songs,
    { sortKey: "nextTargetGap", sortOrder },
    { mode, bpi: 50, rate: 95 },
  ).map((s) => s.title);

describe("次の目標までの点数での並べ替え", () => {
  it("昇順は近い順。達成済みと未プレイは後ろ", () => {
    expect(titles("asc").slice(0, 3)).toEqual(["あと10", "あと100", "あと167"]);
  });

  it("降順は遠い順。達成済みと未プレイはこのときも後ろ", () => {
    expect(titles("desc").slice(0, 3)).toEqual([
      "あと167",
      "あと100",
      "あと10",
    ]);
  });

  it("選んだ目標の決め方に従い、超えた曲は後ろへ回す", () => {
    expect(titles("asc", "customRate").slice(0, 2)).toEqual([
      "あと10",
      "あと167",
    ]);
  });
});
