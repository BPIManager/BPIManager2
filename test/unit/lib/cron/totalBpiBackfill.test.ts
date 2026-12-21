import { describe, it, expect, vi, beforeEach } from "vitest";

const { listBatchTotals, getMaxLogIdByBatch, getLatestScoresUntilLogId, getSongMasterWithDef, rewrite, computeMock } =
  vi.hoisted(() => ({
    listBatchTotals: vi.fn(),
    getMaxLogIdByBatch: vi.fn(),
    getLatestScoresUntilLogId: vi.fn(),
    getSongMasterWithDef: vi.fn(),
    rewrite: vi.fn(),
    computeMock: vi.fn(),
  }));

vi.mock("@/lib/db/domains/logs/batch", () => ({ logBatchRepo: { listBatchTotals } }));
vi.mock("@/lib/db/domains/scores/latest", () => ({
  latestScoresRepo: { getMaxLogIdByBatch, getLatestScoresUntilLogId },
}));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongMasterWithDef } }));
vi.mock("@/lib/db/domains/logs/radar", () => ({ logRadarRepo: {} }));
vi.mock("@/lib/db/orchestrators/totalBpiSeriesRewrite", () => ({ rewriteTotalBpiSeries: rewrite }));
vi.mock("@/lib/bpi/canonicalTotalBpi", () => ({ computeCanonicalTotalBpi: computeMock }));

const { backfillUserVersionTotalBpi } = await import("@/lib/cron/totalBpi/backfill");

beforeEach(() => {
  vi.clearAllMocks();
  getSongMasterWithDef.mockResolvedValue([{ songId: 1, notes: 1000 }]);
  getLatestScoresUntilLogId.mockResolvedValue([{ songId: 1, exScore: 1500 }]);
});

describe("backfillUserVersionTotalBpi", () => {
  it("そのバージョンの母数で算出し直し、過去最高を下回らないようラチェットして変わったバッチだけ書く", async () => {
    listBatchTotals.mockResolvedValue([
      { batchId: "a", totalBpi: 10 },
      { batchId: "b", totalBpi: 12 },
      { batchId: "c", totalBpi: 13 },
    ]);
    getMaxLogIdByBatch.mockResolvedValue(new Map([["a", 1], ["b", 2], ["c", 3]]));
    computeMock.mockReturnValueOnce(8).mockReturnValueOnce(6).mockReturnValueOnce(9);

    const n = await backfillUserVersionTotalBpi("u", "33");

    expect(getSongMasterWithDef).toHaveBeenCalledWith(undefined, "33");
    expect(n).toBe(3);
    expect(rewrite).toHaveBeenCalledWith("u", [
      { batchId: "a", totalBpi: 8 },
      { batchId: "b", totalBpi: 8 },
      { batchId: "c", totalBpi: 9 },
    ]);
  });

  it("値が変わらなければ書かず、dryRun は書き込まない", async () => {
    listBatchTotals.mockResolvedValue([{ batchId: "a", totalBpi: 8 }]);
    getMaxLogIdByBatch.mockResolvedValue(new Map([["a", 1]]));
    computeMock.mockReturnValue(8);
    expect(await backfillUserVersionTotalBpi("u", "33")).toBe(0);
    expect(rewrite).toHaveBeenCalledWith("u", []);

    computeMock.mockReturnValue(5);
    rewrite.mockClear();
    expect(await backfillUserVersionTotalBpi("u", "33", { dryRun: true })).toBe(1);
    expect(rewrite).not.toHaveBeenCalled();
  });
});
