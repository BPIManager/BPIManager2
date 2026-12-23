import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextApiRequest } from "next";

const getScoreHistoryMock = vi.fn();
const getSongMasterWithDefMock = vi.fn();
const getTotalBpiLogsInRangeMock = vi.fn();
const calculateTotalBPIMock = vi.fn();

vi.mock("@/lib/db/aggregates/stats/songTables", () => ({
  statsSongTablesRepo: {
    getScoreHistory: (...a: unknown[]) => getScoreHistoryMock(...a),
  },
}));
vi.mock("@/lib/db/domains/songs/master", () => ({
  songMasterRepo: {
    getSongMasterWithDef: (...a: unknown[]) => getSongMasterWithDefMock(...a),
  },
}));
vi.mock("@/lib/db/domains/userStatusLogs/read", () => ({
  userStatusLogsReadRepo: {
    getTotalBpiLogsInRange: (...a: unknown[]) =>
      getTotalBpiLogsInRangeMock(...a),
  },
}));
vi.mock("@/lib/bpi", () => ({
  BpiCalculator: {
    calculateTotalBPI: (...a: unknown[]) => calculateTotalBPIMock(...a),
    estimateLatentSkill: () => 1,
    ratchetTotalBpi: (prev: number | null, next: number) =>
      prev === null ? next : Math.max(prev, next),
  },
}));

const { handleStatsTotalBpiHistory } = await import(
  "@/lib/subhandlers/stats/totalBPIhistory"
);

const master = [
  { songId: 1, defId: 10, title: "A", notes: 1000, difficulty: "ANOTHER", difficultyLevel: 12 },
];
const log = (exScore: number) => ({
  logId: 100,
  songId: 1,
  bpi: 10,
  exScore,
  lastPlayed: new Date("2026-11-01T12:00:00Z"),
  batchId: "b1",
  title: "A",
  notes: 1000,
  difficulty: "ANOTHER",
  difficultyLevel: 12,
});
const req = { query: { groupBy: "day" } } as unknown as NextApiRequest;
const q = (userId: string) => ({
  userId,
  version: "34" as const,
  levels: [12],
  difficulties: [],
});

describe("handleStatsTotalBpiHistory の過去最高", () => {
  const day = (d: string, exScore: number) => ({ ...log(exScore), logId: exScore, batchId: d, lastPlayed: new Date(`${d}T12:00:00Z`) });
  const totals = async (userId: string, levels: number[]) => {
    const res = await handleStatsTotalBpiHistory({ ...q(userId), levels }, req);
    if (!res.ok) throw new Error("unexpected");
    return (res.body as { totalBpi: number }[]).map((d) => d.totalBpi);
  };

  beforeEach(() => {
    vi.clearAllMocks();
    getSongMasterWithDefMock.mockResolvedValue(master);
    getScoreHistoryMock.mockResolvedValue([day("2026-11-01", 1500), day("2026-11-02", 1600)]);
    getTotalBpiLogsInRangeMock.mockResolvedValue([{ createdAt: new Date("2026-11-02T12:00:00Z"), totalBpi: 40 }]);
    calculateTotalBPIMock.mockImplementation((obs: { exScore: number }[]) => (obs.some((o) => o.exScore === 1600) ? 20 : 30));
  });

  it("☆12・全難易度では、計算し直した値も記録した値も下回らない", async () => {
    expect(await totals("best-12", [12])).toEqual([30, 40]);
  });

  it("ほかの絞り込みでは、記録（☆12 の値）を使わず、その範囲で計算した過去最高を下回らない", async () => {
    expect(await totals("best-all", [11, 12])).toEqual([30, 30]);
    expect(getTotalBpiLogsInRangeMock).not.toHaveBeenCalled();
  });
});

describe("handleStatsTotalBpiHistory の計算順", () => {
  it("取り込みに古いプレー日のスコアが混ざっていても、日付の順に計算する", async () => {
    vi.clearAllMocks();
    getSongMasterWithDefMock.mockResolvedValue([1, 2, 3].map((songId) => ({ ...master[0], songId })));
    getTotalBpiLogsInRangeMock.mockResolvedValue([]);
    const row = (logId: number, songId: number, d: string, batchId: string) => ({ ...log(1500), logId, songId, batchId, lastPlayed: new Date(`${d}T12:00:00Z`) });
    // b2 は後から取り込んだ分。11-01 のスコアを含むので、b1 の 11-02 より先に出てくる
    getScoreHistoryMock.mockResolvedValue([row(2, 2, "2026-11-01", "b2"), row(1, 1, "2026-11-02", "b1"), row(3, 3, "2026-11-03", "b2")]);
    // その時点までにスコアのある譜面の数を、総合BPIの代わりに使う
    calculateTotalBPIMock.mockImplementation((obs: unknown[]) => obs.length);

    const res = await handleStatsTotalBpiHistory(q("order"), req);
    if (!res.ok) throw new Error("unexpected");
    const days = res.body as { rawTotalBpi: number; updatedSongs: { rawTotalBpiAfter: number }[] }[];
    expect(days.map((d) => d.rawTotalBpi)).toEqual([1, 2, 3]);
    expect(days.map((d) => d.updatedSongs[0].rawTotalBpiAfter)).toEqual([1, 2, 3]);
  });
});

describe("handleStatsTotalBpiHistory のキャッシュ", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSongMasterWithDefMock.mockResolvedValue(master);
    getTotalBpiLogsInRangeMock.mockResolvedValue([]);
    calculateTotalBPIMock.mockReturnValue(20);
  });

  it("入力が同じなら2回目は計算せず同じ結果を返すこと", async () => {
    getScoreHistoryMock.mockResolvedValue([log(1500)]);
    const first = await handleStatsTotalBpiHistory(q("cache-same"), req);
    const callsAfterFirst = calculateTotalBPIMock.mock.calls.length;
    expect(callsAfterFirst).toBeGreaterThan(0);

    const second = await handleStatsTotalBpiHistory(q("cache-same"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBe(callsAfterFirst);
    expect(second).toEqual(first);
  });

  it("同じ logId の行が上書き更新されたら計算し直すこと", async () => {
    getScoreHistoryMock.mockResolvedValue([log(1500)]);
    await handleStatsTotalBpiHistory(q("cache-update"), req);
    const callsAfterFirst = calculateTotalBPIMock.mock.calls.length;

    getScoreHistoryMock.mockResolvedValue([log(1600)]);
    const res = await handleStatsTotalBpiHistory(q("cache-update"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBeGreaterThan(callsAfterFirst);
    expect(res).toMatchObject({
      ok: true,
      body: [{ updatedSongs: [{ newExScore: 1600 }] }],
    });
  });

  it("楽曲定義や記録済み総合BPIが変わったら計算し直すこと", async () => {
    getScoreHistoryMock.mockResolvedValue([log(1500)]);
    await handleStatsTotalBpiHistory(q("cache-def"), req);
    let calls = calculateTotalBPIMock.mock.calls.length;

    getSongMasterWithDefMock.mockResolvedValue([{ ...master[0], defId: 11 }]);
    await handleStatsTotalBpiHistory(q("cache-def"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBeGreaterThan(calls);
    calls = calculateTotalBPIMock.mock.calls.length;

    getTotalBpiLogsInRangeMock.mockResolvedValue([
      { createdAt: new Date("2026-11-02T00:00:00Z"), totalBpi: 30 },
    ]);
    await handleStatsTotalBpiHistory(q("cache-def"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBeGreaterThan(calls);
  });

  it("ユーザーが違えば別々に計算すること", async () => {
    getScoreHistoryMock.mockResolvedValue([log(1500)]);
    await handleStatsTotalBpiHistory(q("cache-user-a"), req);
    const calls = calculateTotalBPIMock.mock.calls.length;
    await handleStatsTotalBpiHistory(q("cache-user-b"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBeGreaterThan(calls);
  });

  it("同じ入力で同時に来たリクエストは、計算を1回だけ行い同じ結果を返すこと", async () => {
    getScoreHistoryMock.mockResolvedValue([log(1500)]);
    const [a, b] = await Promise.all([
      handleStatsTotalBpiHistory(q("cache-concurrent"), req),
      handleStatsTotalBpiHistory(q("cache-concurrent"), req),
    ]);
    const callsForOne = calculateTotalBPIMock.mock.calls.length;

    await handleStatsTotalBpiHistory(q("cache-concurrent-ref"), req);
    expect(calculateTotalBPIMock.mock.calls.length).toBe(callsForOne * 2);
    expect(a).toEqual(b);
  });
});
