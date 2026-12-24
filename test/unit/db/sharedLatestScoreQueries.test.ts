import { describe, it, expect } from "vitest";
import { DummyDriver, Kysely, MysqlAdapter, MysqlIntrospector, MysqlQueryCompiler, type QueryCreator } from "kysely";
import type { Database } from "@/types/db";
import { createDbSpy, callsFor } from "../helpers/dbQuerySpy";
import { latestLogIdPerSongSubquery, latestLogIdPerSongScalarSubquery } from "@/lib/db/shared/latestScore/perSong";
import { latestLogIdPerUserSongSubquery, latestLogIdPerUserSongScalarSubquery } from "@/lib/db/shared/latestScore/perUser";
import { correlatedLatestLogId } from "@/lib/db/shared/latestScore/correlated";

type Db = QueryCreator<Database>;
const dbHolder: { current: ReturnType<typeof createDbSpy> } = { current: createDbSpy(undefined) };
/** スパイを Kysely の接続として渡す */
const spyDb = () => dbHolder.current.db as unknown as Db;

describe("latestLogIdPerSongSubquery", () => {
  it("table/userId/versionでのwhereとsongIdでのgroupByを組み立てること", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerSongSubquery(spyDb(), {
      table: "scores",
      userId: "user-1",
      version: "33",
    });

    expect(callsFor(dbHolder.current.calls, "selectFrom")[0].args).toEqual([
      "scores",
    ]);
    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["userId", "=", "user-1"],
    });
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["version", "=", "33"],
    });
    expect(callsFor(dbHolder.current.calls, "groupBy")[0].args).toEqual([
      "songId",
    ]);
  });

  it("versionを省略した場合、version絞り込みのwhereが呼ばれないこと", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerSongSubquery(spyDb(), {
      table: "allScores",
      userId: "user-1",
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toHaveLength(1);
    expect(whereCalls[0].args).toEqual(["userId", "=", "user-1"]);
  });

  it("extraコールバックで追加の絞り込みを差し込めること", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerSongSubquery(spyDb(), {
      table: "scores",
      userId: "user-1",
      version: "33",
      extra: (qb) => qb.where("lastPlayed", "<", new Date("2025-01-01")),
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["lastPlayed", "<", new Date("2025-01-01")],
    });
  });
});

describe("latestLogIdPerUserSongSubquery", () => {
  it("followersOf指定時はuserIdをfollows経由のinサブクエリで絞り込むこと", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerUserSongSubquery(spyDb(), {
      table: "scores",
      version: "33",
      followersOf: "viewer-1",
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    const inCall = whereCalls.find(
      (c) => c.args[0] === "userId" && c.args[1] === "in",
    );
    expect(inCall).toBeDefined();
    expect(callsFor(dbHolder.current.calls, "selectFrom").map((c) => c.args[0])).toContain("follows as f");
    expect(callsFor(dbHolder.current.calls, "groupBy")[0].args).toEqual([
      ["userId", "songId"],
    ]);
  });

  it("userIds配列指定時はuserIdを配列でinフィルタすること", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerUserSongSubquery(spyDb(), {
      table: "scores",
      version: "33",
      userIds: ["a", "b"],
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["userId", "in", ["a", "b"]],
    });
  });

  it("songIds指定時はsongIdのinフィルタが追加されること", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerUserSongSubquery(spyDb(), {
      table: "scores",
      version: "33",
      userIds: ["a"],
      songIds: [10, 20],
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["songId", "in", [10, 20]],
    });
  });

  it("userIds/followersOfどちらも省略した場合、userIdのinフィルタは呼ばれないこと(全ユーザー対象)", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerUserSongSubquery(spyDb(), {
      table: "scores",
      version: "33",
      songIds: [1],
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls.some((c) => c.args[0] === "userId")).toBe(false);
  });
});

describe("latestLogIdPerSongScalarSubquery", () => {
  it("logId列のみを選択しsongIdでgroupByすること(IN句用スカラーサブクエリ)", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerSongScalarSubquery(spyDb(), {
      table: "scores",
      userId: "user-1",
      version: "33",
    });

    expect(callsFor(dbHolder.current.calls, "select")).toHaveLength(1);
    expect(callsFor(dbHolder.current.calls, "groupBy")[0].args).toEqual([
      "songId",
    ]);
  });
});

describe("latestLogIdPerUserSongScalarSubquery", () => {
  it("songIdsを1件のみ指定した場合でもuserId,songIdでgroupByすること", () => {
    dbHolder.current = createDbSpy(undefined);

    latestLogIdPerUserSongScalarSubquery(spyDb(), {
      table: "allScores",
      version: "33",
      songIds: [42],
    });

    const whereCalls = callsFor(dbHolder.current.calls, "where");
    expect(whereCalls).toContainEqual({
      method: "where",
      args: ["songId", "in", [42]],
    });
    expect(callsFor(dbHolder.current.calls, "groupBy")[0].args).toEqual([
      ["userId", "songId"],
    ]);
  });
});

// 接続せずに SQL へコンパイルするだけの Kysely
const compiler = new Kysely<Database>({
  dialect: {
    createAdapter: () => new MysqlAdapter(),
    createDriver: () => new DummyDriver(),
    createIntrospector: (db) => new MysqlIntrospector(db),
    createQueryCompiler: () => new MysqlQueryCompiler(),
  },
});

describe("correlatedLatestLogId", () => {
  const compile = (extra: { userId?: string; followersOf?: string; userIdRef?: string }) =>
    correlatedLatestLogId(compiler, { table: "scores", alias: "r2", songIdRef: "s.songId", version: "33", ...extra }).compile();
  const base = "select max(`r2`.`logId`) as `m` from `scores` as `r2` where `r2`.`version` = ? and `r2`.`songId` = `s`.`songId`";

  it("固定userIdで相関サブクエリを組み立てること", () => {
    const { sql, parameters } = compile({ userId: "viewer-1" });
    expect(sql).toBe(`${base} and \`r2\`.\`userId\` = ?`);
    expect(parameters).toEqual(["33", "viewer-1"]);
  });

  it("followersOf指定時は、公開か承認済みのフォロー相手だけに絞ること", () => {
    const { sql, parameters } = compile({ followersOf: "viewer-1" });
    expect(sql).toBe(
      `${base} and \`r2\`.\`userId\` in (select \`f\`.\`followingId\` from \`follows\` as \`f\` inner join \`users\` as \`u\` on \`u\`.\`userId\` = \`f\`.\`followingId\` where \`f\`.\`followerId\` = ? and (\`u\`.\`isPublic\` = ? or exists (select \`fan\`.\`id\` from \`followApprovalNotifications\` as \`fan\` where \`fan\`.\`recipientId\` = ? and \`fan\`.\`actorId\` = \`f\`.\`followingId\`)))`,
    );
    expect(parameters).toEqual(["33", "viewer-1", 1, "viewer-1"]);
  });

  it("userIdRef指定時は外側カラムに相関させること", () => {
    expect(compile({ userIdRef: "r.userId" }).sql).toBe(`${base} and \`r2\`.\`userId\` = \`r\`.\`userId\``);
  });
});
