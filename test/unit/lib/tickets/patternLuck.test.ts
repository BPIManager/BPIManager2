import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/domains/songPatterns", () => ({ songPatternsRepo: {} }));
const { luckOf } = await import("@/lib/tickets/patternLuck");

describe("luckOf", () => {
  it.each([
    [9.8, -8.7, "swingy"], // TECHNOPHOBIA [A]
    [9.8, 2, "steady"], // 正規か MIRROR で平均以上が出る
    [2, -3, "steady"], // 配置による差がほとんどない
    [5, -3, "normal"],
  ])("標準偏差 %s・正規か MIRROR の差 %s は %s", (sd, fixed, level) => {
    expect(luckOf(sd, fixed).level).toBe(level);
  });
});
