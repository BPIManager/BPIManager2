import { describe, it, expect } from "vitest";
import { iidxVersionQuerySchema } from "@/schemas/common/version";
import { statsQuerySchema } from "@/schemas/stats/query";
import { latestVersion } from "@/constants/iidx/iidxVersions";

describe("iidxVersionQuerySchema", () => {
  it.each(["26", "34", "INF", latestVersion])("%s を受理すること", (v) => {
    expect(iidxVersionQuerySchema.safeParse(v).success).toBe(true);
  });

  it("未指定は最新バージョンになること", () => {
    expect(iidxVersionQuerySchema.parse(undefined)).toBe(latestVersion);
  });

  it.each(["", "99", "abc", "25"])("不正値 %j は検証エラーにすること", (v) => {
    expect(iidxVersionQuerySchema.safeParse(v).success).toBe(false);
  });
});

describe("statsQuerySchema", () => {
  const base = { userId: "u1", version: latestVersion };

  it("level と difficulty を配列として受理すること", () => {
    const r = statsQuerySchema.parse({ ...base, level: "11", difficulty: "ANOTHER" });
    expect(r.level).toEqual([11]);
    expect(r.difficulty).toEqual(["ANOTHER"]);
  });

  it("未指定の level / difficulty は空配列になること", () => {
    const r = statsQuerySchema.parse(base);
    expect(r.level).toEqual([]);
    expect(r.difficulty).toEqual([]);
  });

  it.each([
    { level: "1.5" },
    { level: "0" },
    { level: "13" },
    { level: "abc" },
    { difficulty: "NOPE" },
    { version: "99" },
  ])("不正な入力 %j は検証エラーにすること", (bad) => {
    expect(statsQuerySchema.safeParse({ ...base, ...bad }).success).toBe(false);
  });
});
