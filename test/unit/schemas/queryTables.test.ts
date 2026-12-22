import { describe, it, expect } from "vitest";
import {
  scoresQuerySchema,
  songHistoryQuerySchema,
  selfVersionComparisonQuerySchema,
} from "@/schemas/scores/query";
import { batchesQuerySchema, batchScoresQuerySchema } from "@/schemas/batches/query";
import { followsQuerySchema } from "@/schemas/follows/query";
import { latestVersion } from "@/constants/iidx/iidxVersions";

type Case = [name: string, input: unknown, ok: boolean];

function table(schema: { safeParse: (v: unknown) => { success: boolean } }, cases: Case[]) {
  it.each(cases)("%s", (_name, input, ok) => {
    expect(schema.safeParse(input).success).toBe(ok);
  });
}

describe("scoresQuerySchema", () => {
  table(scoresQuerySchema, [
    ["空クエリを受理（version は最新版）", {}, true],
    ["sortKey の列挙値を受理", { sortKey: "bpi", sortOrder: "desc" }, true],
    ["未知の sortKey を拒否", { sortKey: "nope" }, false],
    ["sortOrder が不正なら拒否", { sortOrder: "up" }, false],
    ["search が 101 文字なら拒否", { search: "a".repeat(101) }, false],
    ["bpiMin が数値でなければ拒否", { bpiMin: "x" }, false],
    ["isSofran は true / 1 のみ受理", { isSofran: "false" }, false],
    ["不正な version を拒否", { version: "99" }, false],
  ]);

  it("isSofran: '1' は true になり、未指定は undefined のままであること", () => {
    expect(scoresQuerySchema.parse({ isSofran: "1" }).isSofran).toBe(true);
    expect(scoresQuerySchema.parse({}).isSofran).toBeUndefined();
  });
});

describe("songHistoryQuerySchema", () => {
  table(songHistoryQuerySchema, [
    ["正常", { userId: "u", songId: "12" }, true],
    ["songId が 0 以下", { userId: "u", songId: "0" }, false],
    ["songId が小数", { userId: "u", songId: "1.5" }, false],
    ["userId が空", { userId: "", songId: "1" }, false],
  ]);
});

describe("selfVersionComparisonQuerySchema", () => {
  table(selfVersionComparisonQuerySchema, [
    ["別バージョン同士を受理", { userId: "u", currentVersion: "33", targetVersion: "32" }, true],
    ["同じバージョン同士を拒否", { userId: "u", currentVersion: "33", targetVersion: "33" }, false],
    ["不正なバージョンを拒否", { userId: "u", currentVersion: "33", targetVersion: "1" }, false],
  ]);
});

describe("batchesQuerySchema", () => {
  table(batchesQuerySchema, [
    ["既定値で受理", { userId: "u" }, true],
    ["topN が 100 を超える", { userId: "u", topN: "101" }, false],
    ["topN が 0", { userId: "u", topN: "0" }, false],
    ["groupedBy が不正", { userId: "u", groupedBy: "day" }, false],
  ]);

  it("既定値が補われること", () => {
    const r = batchesQuerySchema.parse({ userId: "u" });
    expect(r).toMatchObject({ version: latestVersion, groupedBy: "batch", topN: 5 });
  });
});

describe("batchScoresQuerySchema", () => {
  table(batchScoresQuerySchema, [
    ["正常", { userId: "u", batchId: "b", version: "33", type: "week" }, true],
    ["version 未指定は拒否（enum）", { userId: "u", batchId: "b" }, false],
    ["type が不正", { userId: "u", batchId: "b", version: "33", type: "year" }, false],
  ]);
});

describe("followsQuerySchema", () => {
  table(followsQuerySchema, [
    ["正常", { type: "followers", page: "2", limit: "50" }, true],
    ["type が不正", { type: "friends" }, false],
    ["page が 0", { type: "following", page: "0" }, false],
    ["limit が 101", { type: "following", limit: "101" }, false],
  ]);

  it("page / limit の既定値は 1 / 20 であること", () => {
    expect(followsQuerySchema.parse({ type: "following" })).toMatchObject({ page: 1, limit: 20 });
  });
});
