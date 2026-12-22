import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getScoresWithDetails: vi.fn(),
  getSongMasterWithDef: vi.fn(),
  findMaxTotalBpiAsOf: vi.fn(),
  calculateTotalBPI: vi.fn(),
}));

vi.mock("@/lib/db/domains/scores/detail", () => ({ scoreDetailRepo: { getScoresWithDetails: mocks.getScoresWithDetails } }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongMasterWithDef: mocks.getSongMasterWithDef } }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getIidxId: vi.fn(async () => undefined) } }));
vi.mock("@/lib/db/domains/userStatusLogs/read", () => ({ userStatusLogsReadRepo: { findMaxTotalBpiAsOf: mocks.findMaxTotalBpiAsOf } }));
vi.mock("@/lib/arena/prefectureRankings", () => ({ getUserAreaRank: () => null }));
vi.mock("@/lib/bpi", () => ({
  BpiCalculator: {
    calculateTotalBPI: mocks.calculateTotalBPI,
    estimateRank: () => 1,
    ratchetTotalBpi: (best: number | null, fresh: number) => (best === null ? fresh : Math.max(best, fresh)),
  },
}));

const { handleStatsTotalBpi } = await import("@/lib/subhandlers/stats/totalBpi");

const song = (songId: number, difficultyLevel: number, difficulty: string) => ({ songId, difficultyLevel, difficulty, notes: 1000 });
const MASTER = [song(1, 12, "ANOTHER"), song(2, 12, "LEGGENDARIA"), song(3, 11, "ANOTHER"), song(4, 11, "HYPER")];
const ALL = ["HYPER", "ANOTHER", "LEGGENDARIA"];

const run = async (level: number[], difficulty: string[]) => {
  const res = await handleStatsTotalBpi({ userId: "u", version: "34", level, difficulty });
  if (!res.ok) throw new Error("unexpected");
  const [observations, master] = mocks.calculateTotalBPI.mock.calls.at(-1)! as [{ songId: number }[], { songId: number }[]];
  return { body: res.body as Record<string, number>, played: observations.map((o) => o.songId), master: master.map((s) => s.songId) };
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSongMasterWithDef.mockResolvedValue(MASTER);
  mocks.getScoresWithDetails.mockResolvedValue([MASTER[0], MASTER[2]].map((s) => ({ ...s, exScore: 1500 })));
  mocks.findMaxTotalBpiAsOf.mockResolvedValue(50);
  mocks.calculateTotalBPI.mockReturnValue(20);
});

describe("handleStatsTotalBpi", () => {
  it.each([
    [[], []],
    [[12], ALL],
    [[12], []],
  ])("レベル %j・難易度 %j は☆12 の総合BPIで、記録した最高値を下回らない", async (level, difficulty) => {
    const { body, played, master } = await run(level, difficulty);
    expect(master).toEqual([1, 2]);
    expect(played).toEqual([1]);
    expect(body).toMatchObject({ totalBpi: 50, playedCount: 1, totalCount: 2 });
  });

  it.each([
    [[11], ALL, [3, 4], 1],
    [[11, 12], ALL, [1, 2, 3, 4], 2],
    [[12], ["LEGGENDARIA"], [2], 0],
    [[], ["ANOTHER"], [1, 3], 2],
  ])("レベル %j・難易度 %j は、その譜面だけで都度計算し、記録した最高値を使わない", async (level, difficulty, expected, playedCount) => {
    const { body, master } = await run(level, difficulty);
    expect(master).toEqual(expected);
    expect(body).toMatchObject({ totalBpi: 20, playedCount, totalCount: expected.length });
    expect(mocks.findMaxTotalBpiAsOf).not.toHaveBeenCalled();
  });
});
