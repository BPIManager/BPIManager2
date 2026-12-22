import { describe, expect, it } from "vitest";
import { groupBy } from "@/utils/common/groupBy";

describe("groupBy", () => {
  it("キーごとに挿入順でまとめる", () => {
    const m = groupBy([1, 2, 3, 4, 5], (n) => n % 2);
    expect([...m.keys()]).toEqual([1, 0]);
    expect(m.get(1)).toEqual([1, 3, 5]);
    expect(m.get(0)).toEqual([2, 4]);
  });
  it("空なら空の Map", () => {
    expect(groupBy([], (n: number) => n).size).toBe(0);
  });
});
