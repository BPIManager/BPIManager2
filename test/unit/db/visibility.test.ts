import { describe, it, expect } from "vitest";
import {
  DummyDriver,
  Kysely,
  MysqlAdapter,
  MysqlIntrospector,
  MysqlQueryCompiler,
  sql,
} from "kysely";
import {
  canViewUserData,
  wherePublicOnly,
  whereViewableBy,
} from "@/lib/db/shared/visibility";
import { createQueryBuilderSpy, callsFor } from "../helpers/dbQuerySpy";

describe("canViewUserData", () => {
  it("公開ユーザーは他人からも見えること", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: 1,
      }),
    ).toBe(true);
  });

  it("非公開ユーザーは他人からは見えないこと", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: 0,
      }),
    ).toBe(false);
  });

  it("非公開でも自分自身なら見えること", () => {
    expect(
      canViewUserData({
        viewerId: "user-1",
        targetUserId: "user-1",
        isPublic: 0,
      }),
    ).toBe(true);
  });

  it("公開かつ自分自身でも見えること", () => {
    expect(
      canViewUserData({
        viewerId: "user-1",
        targetUserId: "user-1",
        isPublic: 1,
      }),
    ).toBe(true);
  });

  it("viewerId省略時は自分自身判定を行わずisPublicのみで判定すること(公開)", () => {
    expect(
      canViewUserData({
        targetUserId: "target-1",
        isPublic: 1,
      }),
    ).toBe(true);
  });

  it("viewerId省略時は自分自身判定を行わずisPublicのみで判定すること(非公開)", () => {
    expect(
      canViewUserData({
        targetUserId: "target-1",
        isPublic: 0,
      }),
    ).toBe(false);
  });

  it("isPublicがbooleanのfalseでも非公開として扱うこと", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: false,
      }),
    ).toBe(false);
  });

  it("非公開でもhasFollowAccessがtrueなら見えること(#275: 承認済みフォロー)", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: 0,
        hasFollowAccess: true,
      }),
    ).toBe(true);
  });

  it("非公開かつhasFollowAccessがfalseなら見えないこと", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: 0,
        hasFollowAccess: false,
      }),
    ).toBe(false);
  });

  it("hasFollowAccess省略時は未承認として扱うこと", () => {
    expect(
      canViewUserData({
        viewerId: "viewer-1",
        targetUserId: "target-1",
        isPublic: 0,
      }),
    ).toBe(false);
  });
});

describe("wherePublicOnly", () => {
  it("isPublic=1のwhere条件を指定したカラムに追加すること", () => {
    const { proxy, calls } = createQueryBuilderSpy([]);
    wherePublicOnly(proxy as never, "u.isPublic");

    const whereCalls = callsFor(calls, "where");
    expect(whereCalls).toHaveLength(1);
    expect(JSON.stringify(whereCalls[0].args[0])).toBe(
      JSON.stringify(sql.ref("u.isPublic")),
    );
    expect(whereCalls[0].args[1]).toBe("=");
    expect(whereCalls[0].args[2]).toBe(1);
  });
});

describe("whereViewableBy", () => {
  // 接続せずに SQL へコンパイルするだけの Kysely
  const compiler = new Kysely<{ users: { userId: string; isPublic: number } }>({
    dialect: {
      createAdapter: () => new MysqlAdapter(),
      createDriver: () => new DummyDriver(),
      createIntrospector: (db) => new MysqlIntrospector(db),
      createQueryCompiler: () => new MysqlQueryCompiler(),
    },
  });
  const compileFor = (viewerId: string | undefined) =>
    whereViewableBy(
      compiler.selectFrom("users as u").select("u.userId"),
      { userId: "u.userId", isPublic: "u.isPublic" },
      viewerId,
    ).compile();

  it("未ログインなら公開ユーザーだけに絞ること", () => {
    const { sql: text, parameters } = compileFor(undefined);
    expect(text).toContain("`u`.`isPublic` = ?");
    expect(parameters).toEqual([1]);
    expect(text).not.toContain("followApprovalNotifications");
  });

  it("ログイン中なら公開・本人・承認済みフォロー先を許可すること", () => {
    const { sql: text, parameters } = compileFor("viewer-1");
    expect(text).toContain("`u`.`isPublic` = 1");
    expect(text).toContain("`u`.`userId` = ?");
    // 承認記録とフォローの両方がある相手だけを許可する
    expect(text).toContain("from followApprovalNotifications as fan");
    expect(text).toContain("inner join follows as fan_f");
    expect(text).toContain("fan.actorId = `u`.`userId`");
    expect(parameters).toEqual(["viewer-1", "viewer-1"]);
  });
});
