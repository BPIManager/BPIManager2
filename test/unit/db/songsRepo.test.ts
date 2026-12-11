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

const { songMasterRepo } = await import("@/lib/db/domains/songs/master");
const { songSearchRepo } = await import("@/lib/db/domains/songs/search");

describe("songMasterRepo.getSongMasterWithDef", () => {
  it("songsとsongDefを結合したクエリを実行し結果を返すこと", async () => {
    const rows = [{ songId: 1, title: "冥" }];
    dbHolder.current = createDbSpy(rows);

    const result = await songMasterRepo.getSongMasterWithDef();

    expect(result).toEqual(rows);
    expect(callsFor(dbHolder.current.calls, "selectFrom")[0].args).toEqual([
      "songs as s",
    ]);
  });
});

describe("songMasterRepo.getSongWithDefByTitleDifficulty", () => {
  it("title/difficultyで楽曲を検索すること", async () => {
    dbHolder.current = createDbSpy({ songId: 1 });
    const result = await songMasterRepo.getSongWithDefByTitleDifficulty(
      "冥",
      "ANOTHER",
    );
    expect(result).toEqual({ songId: 1 });
    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls[0].args).toEqual(["s.title", "=", "冥"]);
    expect(whereCalls[1].args).toEqual(["s.difficulty", "=", "ANOTHER"]);
  });
});

describe("songSearchRepo.getSongList", () => {
  it("INF以外のバージョンでは$ifにtrueを渡すこと", async () => {
    dbHolder.current = createDbSpy([]);
    await songSearchRepo.getSongList("33");
    expect(callsFor(dbHolder.current.calls, "$if")[0].args[0]).toBe(true);
  });

  it("INFバージョンでは$ifにfalseを渡すこと", async () => {
    dbHolder.current = createDbSpy([]);
    await songSearchRepo.getSongList("INF");
    expect(callsFor(dbHolder.current.calls, "$if")[0].args[0]).toBe(false);
  });

  it("title→difficulty順でソートされること", async () => {
    dbHolder.current = createDbSpy([]);
    await songSearchRepo.getSongList("33");
    const orderByCalls = callsFor(dbHolder.current.calls, "orderBy");
    expect(orderByCalls[0].args).toEqual(["s.title", "asc"]);
    expect(orderByCalls[1].args).toEqual(["s.difficulty", "asc"]);
  });
});

describe("songMasterRepo.getSongById", () => {
  it("songIdで楽曲を検索すること", async () => {
    const row = { songId: 1, title: "冥" };
    dbHolder.current = createDbSpy(row);
    const result = await songMasterRepo.getSongById(1);
    expect(result).toEqual(row);
    expect(callsFor(dbHolder.current.calls, "where")[0].args).toEqual([
      "s.songId",
      "=",
      1,
    ]);
  });
});
