import { describe, it, expect, vi } from "vitest";
import { createDbSpy, callsFor } from "../helpers/dbQuerySpy";

const { dbHolder } = vi.hoisted(() => ({
  dbHolder: { current: null as ReturnType<typeof import("../helpers/dbQuerySpy")["createDbSpy"]> | null },
}));

vi.mock("@/lib/db", () => ({
  get db() {
    return dbHolder.current!.db;
  },
}));

const { ticketsRepo } = await import("@/lib/db/aggregates/tickets");

describe("ticketsRepo.getLatestTotalBpi", () => {
  it("結果がある場合数値化して返すこと", async () => {
    dbHolder.current = createDbSpy({ totalBpi: "35.5" });
    const result = await ticketsRepo.getLatestTotalBpi("user-1", "33");
    expect(result).toBe(35.5);
  });

  it("結果がない場合nullを返すこと", async () => {
    dbHolder.current = createDbSpy(undefined);
    const result = await ticketsRepo.getLatestTotalBpi("user-1", "33");
    expect(result).toBeNull();
  });
});

describe("ticketsRepo.getTopSongsForTicket", () => {
  const makeRow = (songId: number, patternScore: number) => ({
    songId,
    patternScore,
    patternRank: "12",
    topRatio: "0.0025",
    z: "2.5",
    title: `曲${songId}`,
    difficulty: "ANOTHER",
    difficultyLevel: 12,
    notes: 1000,
    bpm: "200",
    textage: null,
    exScore: 1800,
    bpi: "30",
    clearState: "HARD CLEAR",
    upvoteCount: "2",
    downvoteCount: "1",
    myVote: null,
    focusElement: "scratch",
    usesFocus: 1,
  });

  it("PAGE_SIZE+1件返ってきた場合、10件に切り詰めhasMoreがtrueになること", async () => {
    const rows = Array.from({ length: 11 }, (_, i) => makeRow(i, i));
    dbHolder.current = createDbSpy(rows);

    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", 30);

    expect(result.items).toHaveLength(10);
    expect(result.hasMore).toBe(true);
  });

  it("順位・topRatio・z を数値にして返すこと", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50)]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", 30);
    expect(result.items[0]).toMatchObject({ patternScore: 50, patternRank: 12, topRatio: 0.0025, z: 2.5 });
  });

  it("bpiGapはtotalBpiと曲bpiの差になること", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50)]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", 35);
    expect(result.items[0].bpiGap).toBe(5);
  });

  it("totalBpiがnullの場合bpiGapはnullになること", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50)]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", null);
    expect(result.items[0].bpiGap).toBeNull();
  });

  it("1P はチケット番号の行を、2P は左右逆の並びの行を引くこと", async () => {
    const patternWhere = () =>
      callsFor(dbHolder.current!.calls, "where").find((c) => c.args[0] === "sp.pattern")?.args;

    dbHolder.current = createDbSpy([]);
    await ticketsRepo.getTopSongsForTicket("2641753", "1P", "all", "user-1", "33", null);
    expect(patternWhere()).toEqual(["sp.pattern", "=", "2641753"]);

    dbHolder.current = createDbSpy([]);
    await ticketsRepo.getTopSongsForTicket("2641753", "2P", "all", "user-1", "33", null);
    expect(patternWhere()).toEqual(["sp.pattern", "=", "3571462"]);
  });

  it("topRatio の小さい順、同じなら EX スコアの差の見込みが大きい順に並べること", async () => {
    dbHolder.current = createDbSpy([]);
    await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", null);
    expect(callsFor(dbHolder.current.calls, "orderBy").map((c) => c.args)).toEqual([
      ["sp.topRatio", "asc"],
      ["sp.score", "desc"],
      ["sp.songId", "asc"],
    ]);
  });

  it("main では譜面ごとのいちばん強い要素を重視した topRatio で並べ、その要素を返すこと", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50)]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "main", "user-1", "33", null);
    const orders = callsFor(dbHolder.current.calls, "orderBy").map((c) => c.args);
    expect(orders[0]![0]).not.toBe("sp.topRatio");
    expect(orders.slice(1)).toEqual([
      ["sp.score", "desc"],
      ["sp.songId", "asc"],
    ]);
    expect(result.items[0]!.focusElement).toBe("scratch");
  });

  it("main でも、重視する要素がない譜面は null を返すこと", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50), { ...makeRow(2, 40), usesFocus: 0 }]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "main", "user-1", "33", null);
    expect(callsFor(dbHolder.current.calls, "orderBy")[0]!.args[0]).not.toBe("sp.topRatio");
    expect(result.items.map((i) => i.focusElement)).toEqual(["scratch", null]);
  });

  it("all では重視した要素を null にすること", async () => {
    dbHolder.current = createDbSpy([makeRow(1, 50)]);
    const result = await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", null);
    expect(result.items[0]!.focusElement).toBeNull();
  });

  it("offsetが適用されること", async () => {
    dbHolder.current = createDbSpy([]);
    await ticketsRepo.getTopSongsForTicket("1234567", "1P", "all", "user-1", "33", null, 20);
    expect(callsFor(dbHolder.current.calls, "offset")[0].args).toEqual([20]);
  });
});
