import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ read: vi.fn(), save: vi.fn() }));

vi.mock("@/constants/iidx/iidxVersions", () => ({ latestVersion: "34" }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getAllUserIds: async () => Array.from({ length: 250 }, (_, i) => ({ userId: `u${i}` })) } }));
vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: {
    getSongMasterWithDef: async () =>
      Array.from({ length: 240 }, (_, i) => ({ songId: i, title: `曲${i}`, difficulty: "ANOTHER", difficultyLevel: i < 120 ? 12 : 11, notes: 1500, bpm: "150", wrScore: 2950, kaidenAvg: 2500, coef: 1, mu: -6, sigma: 0.4, residualVar: 0.02 })),
  },
}));
vi.mock("@/lib/db/aggregates/stats/latestScores", () => ({ statsLatestScoresRepo: { getLatestScoresWithMusicDataForAllUsers: (...a: unknown[]) => h.read(...a) } }));
vi.mock("@/lib/db/domains/songBpiOffsets", () => ({ songBpiOffsetsRepo: { bulkUpsert: (...a: unknown[]) => h.save(...a) } }));

import { updateSongBpiOffsets } from "@/lib/cron/songBpiOffsets";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
});

describe("updateSongBpiOffsets", () => {
  it("今作と前作のスコアをページに分けて読み、レベルごとの本人の平均と比べて保存する", async () => {
    // ☆11 は全曲高く、☆12 は曲 0 だけ高い
    h.read.mockImplementation(async (_v: string, userIds: string[]) => userIds.flatMap((userId) => Array.from({ length: 240 }, (_, songId) => ({ userId, songId, exScore: songId >= 120 ? 2800 : songId === 0 ? 2700 : 2400 }))));
    await updateSongBpiOffsets();
    expect(h.read.mock.calls.map(([v, ids]) => [v, ids.length])).toEqual([["34", 200], ["34", 50], ["33", 200], ["33", 50]]);
    const rows = new Map(h.save.mock.calls[0]![0].map((r: { songId: number }) => [r.songId, r]));
    expect(rows.get(0)).toMatchObject({ players: 500 });
    expect(Number((rows.get(0) as { bpiOffset: string }).bpiOffset)).toBeGreaterThan(5);
    expect(rows.get(200)).toEqual({ songId: 200, bpiOffset: expect.stringMatching(/^-?0\.00$/), players: 500 });
  });

  it("スコアのない曲と、曲定義のない曲は保存しない", async () => {
    h.read.mockResolvedValue([{ userId: "u0", songId: 999, exScore: 100 }]);
    await updateSongBpiOffsets();
    expect(h.save).toHaveBeenCalledWith([]);
  });
});
