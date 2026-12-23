import { describe, expect, it } from "vitest";
import { resolveTotalBpiScope, totalBpiScopeLabel } from "@/utils/stats/totalBpiScope";

const ALL = ["HYPER", "ANOTHER", "LEGGENDARIA"];
const labelOf = (levels: string[], difficulties: string[]) => totalBpiScopeLabel(resolveTotalBpiScope(levels, difficulties));

describe("総合BPIの範囲", () => {
  it.each([
    [["12"], ALL, "☆12"],
    [["11"], ALL, "☆11"],
    [["12", "11"], ALL, "☆11+☆12"],
    [["12"], ["LEGGENDARIA", "ANOTHER"], "☆12 [A][L]"],
    [["11", "12"], ["ANOTHER"], "☆11+☆12 [A]"],
  ])("レベル %j・難易度 %j は %s と表す", (levels, difficulties, expected) => {
    expect(labelOf(levels, difficulties)).toBe(expected);
  });

  it("何も選んでいない条件は、すべて選んだものとして扱う", () => {
    expect(resolveTotalBpiScope([], [])).toEqual({ levels: ["11", "12"], difficulties: ALL });
    expect(labelOf([], ["ANOTHER"])).toBe("☆11+☆12 [A]");
    expect(labelOf(["12"], [])).toBe("☆12");
  });

  it("選んだ順番によらず、同じ範囲になる", () => {
    expect(resolveTotalBpiScope(["12", "11"], [...ALL].reverse())).toEqual(resolveTotalBpiScope(["11", "12"], ALL));
  });
});
