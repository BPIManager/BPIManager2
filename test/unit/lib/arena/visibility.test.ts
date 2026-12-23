import { beforeEach, describe, expect, it, vi } from "vitest";

const getStatsPrivacy = vi.fn();
vi.mock("@/lib/db/domains/arenaPrivacy", () => ({ getStatsPrivacy }));
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getIidxId: async () => ({ iidxId: "00000000" }) } }));
vi.mock("@/lib/arena/prefectureRankings", () => ({ getUserAreaRank: () => ({ area: "東京都", rank: 1 }) }));
vi.mock("@/lib/db/domains/arenaHistory", () => ({
  getArenaStatsHistory: async () => [{ fetchedAt: "2026-12-01", arenaClass: "A1", arenaRank: 5, wins: 1, a1continue: "3" }],
}));

const { getArenaVisibility, maskArenaRows } = await import("@/lib/arena/visibility");
const { handleStatsAreaRank } = await import("@/lib/subhandlers/stats/areaRank");
const { handleStatsArenaHistory } = await import("@/lib/subhandlers/stats/arenaHistory");

const privacy = (o: object = {}) => ({ showArenaClass: 0, showArenaRank: 0, showArea: 0, showGrade: 0, ...o });
beforeEach(() => getStatsPrivacy.mockReset().mockResolvedValue(privacy()));

describe("getArenaVisibility", () => {
  it("本人には設定によらずすべて見せ、未ログインと他人には設定どおりにする", async () => {
    expect(await getArenaVisibility("a", "a")).toEqual({ arenaClass: true, arenaRank: true, area: true });
    for (const viewer of [null, "b"]) expect(await getArenaVisibility("a", viewer)).toEqual({ arenaClass: false, arenaRank: false, area: false });
  });
});

describe("maskArenaRows", () => {
  const rows = [{ arenaClass: "A1", arenaRank: 5 }];
  it("順位が非公開なら順位だけ、クラスが非公開なら行ごと伏せる", () => {
    const v = { arenaClass: true, arenaRank: false, area: false };
    expect(maskArenaRows(rows, v)).toEqual([{ arenaClass: "A1", arenaRank: null }]);
    expect(maskArenaRows(rows, { ...v, arenaRank: true })).toEqual(rows);
    expect(maskArenaRows(rows, { ...v, arenaClass: false, arenaRank: true })).toEqual([]);
  });
});

describe("アリーナの公開設定を守る API", () => {
  it("areaRank は、地域が非公開なら他人に null を返す", async () => {
    expect(await handleStatsAreaRank({ userId: "a", viewerId: null })).toMatchObject({ ok: true, body: null });
    expect(await handleStatsAreaRank({ userId: "a", viewerId: "a" })).toMatchObject({ body: { area: "東京都" } });
    getStatsPrivacy.mockResolvedValue(privacy({ showArea: 1 }));
    expect(await handleStatsAreaRank({ userId: "a", viewerId: null })).toMatchObject({ body: { area: "東京都" } });
  });

  it("arenaHistory は、順位が非公開なら classRank・globalRank も出さない", async () => {
    const q = { userId: "a", version: "33", startDate: new Date(), endDate: new Date() };
    getStatsPrivacy.mockResolvedValue(privacy({ showArenaClass: 1 }));
    expect(await handleStatsArenaHistory({ ...q, viewerId: null })).toMatchObject({
      body: [{ arenaClass: "A1", arenaRank: null, classRank: null, globalRank: null }],
    });
    getStatsPrivacy.mockResolvedValue(privacy());
    expect(await handleStatsArenaHistory({ ...q, viewerId: null })).toMatchObject({ body: [] });
  });
});
