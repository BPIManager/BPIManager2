import { describe, expect, it } from "vitest";
import { evaluatePlayOptions, FILTER_PATTERNS, OPTION_PATTERNS, R_RANDOM_PATTERNS, S_RANDOM_GACHI_RATIO } from "@/lib/tickets/playOptions";

const MIRROR = "7654321";
/** 指定しない並びは、5040 通りのちょうど真ん中 */
const standings = (set: Record<string, number> = {}) =>
  new Map(OPTION_PATTERNS.map((p) => [p, { topRatio: set[p] ?? 0.5, z: set[p] !== undefined ? (0.5 - set[p]) * 3 : 0 }]));
const optionOf = (r: ReturnType<typeof evaluatePlayOptions>, side: "1P" | "2P", option: string) => r![side].options.find((o) => o.option === option)!;

describe("evaluatePlayOptions", () => {
  it("R-RANDOM は左右にずらした 12 通りで、鏡像も含む", () => {
    expect(R_RANDOM_PATTERNS).toHaveLength(12);
    expect(R_RANDOM_PATTERNS).toContain("2345671");
    expect(R_RANDOM_PATTERNS).toContain("3217654");
    expect(new Set(R_RANDOM_PATTERNS).size).toBe(12);
  });
  it("正規が当たりなら正規をすすめ、2P では MIRROR をすすめる", () => {
    const r = evaluatePlayOptions(standings({ "1234567": 0.01 }));
    expect(r!["1P"].recommended).toEqual(["正規"]);
    expect(r!["2P"].recommended).toEqual(["MIRROR"]);
    expect(optionOf(r, "1P", "正規").hitRate).toBe(1);
  });
  it("R-RANDOM でたまにとても良い並びが出て、悪い並びが出なければ R-RANDOM をすすめる", () => {
    const r = evaluatePlayOptions(standings({ "3456712": 0.03, "5432176": 0.04 }));
    expect(optionOf(r, "1P", "R-RANDOM").hitRate).toBeCloseTo(2 / 12);
    expect(r!["1P"].recommended).toEqual(["R-RANDOM"]);
  });
  it("正規・MIRROR・R-RANDOM がどれも悪ければ RANDOM をすすめる", () => {
    const bad = Object.fromEntries(["1234567", MIRROR, ...R_RANDOM_PATTERNS].map((p) => [p, 0.95]));
    expect(evaluatePlayOptions(standings(bad))!["1P"].recommended).toEqual(["RANDOM"]);
  });
  it("正規と MIRROR がどちらも当たりなら両方をすすめ、差がなければすすめない", () => {
    expect(evaluatePlayOptions(standings({ "1234567": 0.02, [MIRROR]: 0.05 }))!["1P"].recommended).toEqual(["正規", "MIRROR"]);
    expect(evaluatePlayOptions(standings())!["1P"].recommended).toEqual([]);
  });
  it("おすすめを先に、あとは当たり確率の高い順に並べる", () => {
    const r = evaluatePlayOptions(standings({ "3456712": 0.03, "5432176": 0.04, [MIRROR]: 0.05 }));
    expect(r!["1P"].options.map((o) => o.option)).toEqual(["MIRROR", "R-RANDOM", "RANDOM", "正規"]);
  });
  it("ガチ押しばかりの譜面は S-RANDOM だけをすすめ、先頭に出す", () => {
    const r = evaluatePlayOptions(standings({ "1234567": 0.01 }), S_RANDOM_GACHI_RATIO);
    expect(r!["1P"].recommended).toEqual(["S-RANDOM"]);
    expect(r!["1P"].options[0]).toMatchObject({ option: "S-RANDOM", hitRate: null });
    expect(r!["2P"].recommended).toEqual(["S-RANDOM"]);
  });
  it("ガチ押しが少ない譜面には S-RANDOM を出さない", () => {
    const r = evaluatePlayOptions(standings(), S_RANDOM_GACHI_RATIO - 0.01);
    expect(r!["1P"].options.map((o) => o.option)).not.toContain("S-RANDOM");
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
