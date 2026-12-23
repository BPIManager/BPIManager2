import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  scores: vi.fn(async (_version: string, _ids: string[]) => [] as unknown[]),
  upsert: vi.fn(async (_rows: unknown[]) => {}),
  remove: vi.fn(async (_ids: string[], _version: string) => {}),
}));
vi.mock("@/lib/songElements/profiles", () => ({ getElementProfiles: async () => new Map() }));
vi.mock("@/lib/elementTendency/elements", () => ({ buildElementSongs: () => new Map(), calculateElementBpis: () => new Map() }));
vi.mock("@/lib/bpi/canonicalTotalBpi", () => ({ computeCanonicalTotalBpi: () => 10 }));
vi.mock("@/lib/radar/calculator", () => {
  const c = { totalBpi: 1 };
  return { buildRadarSongMaster: () => [], calculateRadar: () => ({ NOTES: c, CHORD: c, PEAK: c, CHARGE: c, SCRATCH: c, SOFLAN: c }) };
});
vi.mock("@/lib/db/aggregates/stats/latestScores", () => ({ statsLatestScoresRepo: { getLatestScoresWithMusicDataForAllUsers: m.scores } }));
vi.mock("@/lib/db/aggregates/stats/songTables", () => ({ statsSongTablesRepo: { getFilteredSongKeys: async () => new Set() } }));
vi.mock("@/lib/db/domains/songs/master", () => ({ songMasterRepo: { getSongMasterWithDef: async () => [] } }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getAllUserIds: async () => [{ userId: "both" }, { userId: "ac" }] } }));
vi.mock("@/lib/db/domains/radar", () => ({ radarCacheRepo: { bulkUpsert: m.upsert, deleteForUsers: m.remove } }));
vi.mock("@/lib/db/domains/userElements", () => ({ userElementsRepo: { bulkUpsert: async () => {}, deleteForUsers: async () => {} } }));

import { latestVersion } from "@/constants/iidx/iidxVersions";
import { updateAllUserRadarCache } from "@/lib/cron/radar";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
});

describe("updateAllUserRadarCache", () => {
  it("最新バージョンと INFINITAS のそれぞれで、スコアのある人だけのキャッシュを作る", async () => {
    m.scores.mockImplementation(async (version) =>
      version === "INF" ? [{ userId: "both" }] : [{ userId: "both" }, { userId: "ac" }],
    );
    await updateAllUserRadarCache();
    const written = m.upsert.mock.calls.map(([rows]) => (rows as { userId: string; version: string }[]).map((r) => [r.userId, r.version]));
    expect(written).toEqual([[["both", latestVersion], ["ac", latestVersion]], [["both", "INF"]]]);
    expect(m.remove.mock.calls).toEqual([[[], latestVersion], [["ac"], "INF"]]);
  });
});
