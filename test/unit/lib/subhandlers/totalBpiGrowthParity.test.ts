import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BpiHistoryItem } from "@/types/stats/bpiHistory";

const mocks = vi.hoisted(() => ({ recorded: [] as { createdAt: Date; totalBpi: number }[] }));

const song = (songId: number, difficultyLevel: number) => ({ songId, defId: songId, title: `S${songId}`, difficultyLevel, difficulty: "ANOTHER", notes: 1000 });
const MASTER = [song(1, 12), song(2, 12), song(3, 11), song(4, 11)];
const LOGS = [
  [1, 1200, "2026-10-30"], [3, 1300, "2026-10-30"], [2, 1500, "2026-11-10"], [4, 900, "2026-11-20"],
  [3, 1600, "2026-12-01"], [1, 1700, "2026-12-05"],
].map(([songId, exScore, day], i) => ({
  ...MASTER[(songId as number) - 1], logId: i + 1, exScore: exScore as number, bpi: 0, batchId: `b${i}`, lastPlayed: new Date(`${day}T12:00:00Z`),
}));

vi.mock("@/lib/db/aggregates/stats/songTables", () => ({ statsSongTablesRepo: { getScoreHistory: async () => LOGS } }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongMasterWithDef: async () => MASTER } }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getIidxId: async () => undefined } }));
vi.mock("@/lib/db/domains/scores/detail", () => ({
  scoreDetailRepo: {
    getScoresWithDetails: async (_u: string, _v: string, { targetTime }: { targetTime: Date }) => [
      ...new Map(LOGS.filter((l) => l.lastPlayed <= targetTime).map((l) => [l.songId, l])).values(),
    ],
  },
}));
vi.mock("@/lib/db/domains/userStatusLogs/read", () => ({
  userStatusLogsReadRepo: {
    getTotalBpiLogsInRange: async () => mocks.recorded,
    findMaxTotalBpiAsOf: async (_u: string, _v: string, at: Date) =>
      mocks.recorded.filter((r) => r.createdAt <= at).reduce<number | null>((m, r) => Math.max(m ?? r.totalBpi, r.totalBpi), null),
  },
}));
vi.mock("@/lib/arena/prefectureRankings", () => ({ getUserAreaRank: () => null }));
vi.mock("@/lib/bpi", () => ({
  BpiCalculator: {
    // 譜面が増えると下がることもある値にして、過去最高を下回らない扱いも通す
    calculateTotalBPI: (obs: { songId: number; exScore: number }[], master: { songId: number }[]) => {
      const own = obs.filter((o) => master.some((m) => m.songId === o.songId));
      return own.length ? own.reduce((a, o) => a + o.exScore, 0) / own.length / 40 : -15;
    },
    estimateLatentSkill: () => 0,
    estimateRank: () => 1,
    ratchetTotalBpi: (best: number | null, fresh: number) => (best === null ? fresh : Math.max(best, fresh)),
  },
}));

const { handleStatsTotalBpi } = await import("@/lib/subhandlers/stats/totalBpi");
const { getTotalBpiHistory } = await import("@/lib/subhandlers/stats/totalBPIhistory");
const { diffOfShown, growthSince } = await import("@/utils/stats/totalBpiGrowth");

beforeEach(() => {
  mocks.recorded = [];
});

describe("推移から出した伸びと、日付を指定して計算した総合BPIの差", () => {
  const ALL = ["HYPER", "ANOTHER", "LEGGENDARIA"];
  it.each([
    ["☆11", [11], false],
    ["☆12（記録あり）", [12], true],
    ["☆11+☆12", [11, 12], false],
  ])("%s で一致する", async (name, levels, hasRecord) => {
    if (hasRecord) mocks.recorded = [{ createdAt: new Date("2026-11-10T13:00:00Z"), totalBpi: 39 }];
    const at = async (asOf?: string) => {
      const res = await handleStatsTotalBpi({ userId: name, version: "34", level: levels, difficulty: ALL, asOf });
      if (!res.ok) throw new Error("unexpected");
      return (res.body as { totalBpi: number }).totalBpi;
    };
    const history = (await getTotalBpiHistory({ userId: name, version: "34", levels, difficulties: ALL }, "day")) as BpiHistoryItem[];
    const now = await at();
    for (const day of ["2026-10-31", "2026-11-10", "2026-11-25", "2026-11-30", "2026-12-05"])
      expect([day, growthSince(history, day)]).toEqual([day, diffOfShown(now, await at(day))]);
  });
});
