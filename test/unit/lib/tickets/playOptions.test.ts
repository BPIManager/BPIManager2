import { describe, expect, it } from "vitest";
import { evaluatePlayOptions, FILTER_PATTERNS, OPTION_PATTERNS, R_RANDOM_PATTERNS } from "@/lib/tickets/playOptions";

const NORMAL = "1234567";
const MIRROR = "7654321";
/** 指定しない並びは、5040 通りのちょうど真ん中 */
const ratios = (set: Record<string, number> = {}) => new Map(OPTION_PATTERNS.map((p) => [p, set[p] ?? 0.5]));
const allOf = (patterns: readonly string[], ratio: number) => Object.fromEntries(patterns.map((p) => [p, ratio]));
const names = (r: ReturnType<typeof evaluatePlayOptions>, side: "1P" | "2P" = "1P") => r![side].options.map((o) => o.option);

describe("evaluatePlayOptions", () => {
  it("R-RANDOM は左右にずらした 12 通りで、鏡像も含む", () => {
    expect(R_RANDOM_PATTERNS).toHaveLength(12);
    expect(R_RANDOM_PATTERNS).toContain("2345671");
    expect(R_RANDOM_PATTERNS).toContain("3217654");
    expect(new Set(R_RANDOM_PATTERNS).size).toBe(12);
  });
  it("正規が良い並びなら正規をすすめ、2P では MIRROR をすすめる", () => {
    const r = evaluatePlayOptions(ratios({ [NORMAL]: 0.01 }));
    expect(r!["1P"].recommended).toEqual(["正規"]);
    expect(r!["2P"].recommended).toEqual(["MIRROR"]);
    expect(r!["1P"].options[0]).toEqual({ option: "正規", topRatio: 0.01 });
  });
  it("上位 10% をわずかに外れる並びでも、ほかより良ければすすめる", () => {
    expect(evaluatePlayOptions(ratios({ [MIRROR]: 0.102 }))!["1P"].recommended).toEqual(["MIRROR"]);
  });
  it("引き直すと良い並びが出やすい R-RANDOM は、RANDOM より上に来る", () => {
    // 3 回引いて 1 度でも 4 つの良い並びが出る確率は 1 − (8/12)^3 ≒ 70%
    const r = evaluatePlayOptions(ratios(allOf(R_RANDOM_PATTERNS.slice(0, 4), 0.02)));
    expect(names(r)[0]).toBe("R-RANDOM");
    expect(r!["1P"].options[0]).toMatchObject({ hitRate: 4 / 12, missRate: 0 });
  });
  it("正規・MIRROR・R-RANDOM がどれも並みなら、引き直せる RANDOM をすすめる", () => {
    expect(evaluatePlayOptions(ratios())!["1P"].recommended).toEqual(["RANDOM"]);
  });
  it("差が小さいものは両方をすすめ、どれも同じくらいならすすめない", () => {
    expect(evaluatePlayOptions(ratios({ [NORMAL]: 0.02, [MIRROR]: 0.05 }))!["1P"].recommended).toEqual(["正規", "MIRROR"]);
    expect(evaluatePlayOptions(ratios(allOf(OPTION_PATTERNS, 0.25)))!["1P"].recommended).toEqual([]);
  });
  it("期待できる並びの良い順に並べる", () => {
    const r = evaluatePlayOptions(ratios({ [MIRROR]: 0.1, [NORMAL]: 0.9 }));
    expect(names(r)).toEqual(["MIRROR", "RANDOM", "R-RANDOM", "正規"]);
  });
  it("S-RANDOM に向く譜面では、段階を付けて先頭に加える。ほかの順は変わらない", () => {
    const set = ratios({ [NORMAL]: 0.01 });
    const [plain, withS] = [evaluatePlayOptions(set), evaluatePlayOptions(set, "C")];
    expect(names(plain)).not.toContain("S-RANDOM");
    for (const side of ["1P", "2P"] as const) {
      expect(withS![side].options).toEqual([{ option: "S-RANDOM", tier: "C" }, ...plain![side].options]);
      expect(withS![side].recommended).toEqual(["S-RANDOM", ...plain![side].recommended]);
    }
  });
  it("絞り込みの並びは、左右逆にしても同じ集まり", () => {
    const rev = (p: string) => [...p].reverse().join("");
    for (const ps of [FILTER_PATTERNS.regular!, FILTER_PATTERNS.rRandom!]) expect(new Set(ps.map(rev))).toEqual(new Set(ps));
    expect(FILTER_PATTERNS.random).toBeNull();
  });
  it("並びがそろっていない譜面は null", () => {
    expect(evaluatePlayOptions(new Map())).toBeNull();
  });
});
