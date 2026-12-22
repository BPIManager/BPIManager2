import { describe, it, expect, vi, beforeEach } from "vitest";

const getAll = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: { getAllSongsWithCurrentDef: getAll },
}));

import {
  getSongWithDefCached,
  invalidateSongDefsCache,
} from "@/lib/cache/songDefs";

const row = (mu: number) => [{ title: "A", difficulty: "ANOTHER", mu }];

describe("songDefs cache", () => {
  beforeEach(() => {
    vi.useRealTimers();
    invalidateSongDefsCache();
    getAll.mockReset();
  });

  it("TTL 内は再読み込みしないこと", async () => {
    getAll.mockResolvedValue(row(1));
    await getSongWithDefCached("A", "ANOTHER");
    await getSongWithDefCached("A", "ANOTHER");
    expect(getAll).toHaveBeenCalledTimes(1);
  });

  it("TTL を過ぎたら再読み込みすること", async () => {
    vi.useFakeTimers();
    getAll.mockResolvedValue(row(1));
    await getSongWithDefCached("A", "ANOTHER");
    vi.advanceTimersByTime(60 * 60 * 1000 + 1);
    getAll.mockResolvedValue(row(2));
    const song = await getSongWithDefCached("A", "ANOTHER");
    expect(song?.mu).toBe(2);
  });

  it("読み込み中の無効化が、古いデータの再設定で打ち消されないこと", async () => {
    let resolveOld!: (v: unknown) => void;
    getAll.mockReturnValueOnce(new Promise((r) => (resolveOld = r)));
    const pending = getSongWithDefCached("A", "ANOTHER");

    invalidateSongDefsCache();
    getAll.mockResolvedValue(row(2));
    resolveOld(row(1));
    await pending;

    const song = await getSongWithDefCached("A", "ANOTHER");
    expect(song?.mu).toBe(2);
  });
});
