import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {} }));

const { pickBestPerSong } = await import("@/lib/db/domains/scores/detail");

const row = (songId: number, logId: number, exScore: number) => ({ songId, logId, exScore });

describe("pickBestPerSong", () => {
  it("曲ごとに最大EXスコアの行を1件ずつ選ぶこと", () => {
    const picked = pickBestPerSong([
      row(1, 10, 1500),
      row(1, 11, 1600),
      row(2, 12, 900),
      row(1, 13, 1550),
    ]);
    expect(picked).toEqual([row(1, 11, 1600), row(2, 12, 900)]);
  });

  it("同点の行が複数あるときは logId が最大の行を採ること", () => {
    expect(pickBestPerSong([row(1, 20, 1600), row(1, 30, 1600), row(1, 25, 1600)])).toEqual([
      row(1, 30, 1600),
    ]);
    // 行の並び順に依存しないこと
    expect(pickBestPerSong([row(1, 30, 1600), row(1, 20, 1600)])).toEqual([row(1, 30, 1600)]);
  });

  it("logId が大きくてもEXスコアが低い行は採らないこと", () => {
    expect(pickBestPerSong([row(1, 5, 1700), row(1, 99, 1650)])).toEqual([row(1, 5, 1700)]);
  });

  it("空の入力では空配列を返すこと", () => {
    expect(pickBestPerSong([])).toEqual([]);
  });
});
