import { describe, it, expect, vi } from "vitest";
import { formatSection, rankElements, spotParts, topPercent } from "@/utils/songs/chartElements";
import { textagePagePath } from "@/utils/songs/links";
import { parseSections } from "@/lib/db/domains/chartElements";

vi.mock("@/lib/db", () => ({ db: {} }));

describe("topPercent", () => {
  it("順位を上位 X% にする。いちばん上でも 1%", () => {
    expect(topPercent(100)).toBe(1);
    expect(topPercent(99.5)).toBe(1);
    expect(topPercent(85)).toBe(15);
    expect(topPercent(0)).toBe(100);
  });
});

describe("formatSection", () => {
  it("1 小節だけなら範囲にしない", () => {
    expect(formatSection({ from: 54, to: 57 })).toBe("54〜57小節");
    expect(formatSection({ from: 54, to: 54 })).toBe("54小節");
  });
});

describe("spotParts", () => {
  it("小節の中の位置を拍で表す", () => {
    expect(spotParts({ measure: 35, pos: 0 })).toEqual({ measure: 35, beat: 1 });
    expect(spotParts({ measure: 35, pos: 72 })).toEqual({ measure: 35, beat: 3 });
  });
});

describe("rankElements", () => {
  it("主な要素を先に、残りを強い順に並べる", () => {
    const s = (element: "jack" | "trill" | "chord", average: number, main = false) => ({ element, average, strength: average, share: 0.1, scale: 1, main, sections: [] });
    expect(rankElements([s("jack", 95), s("trill", 80, true), s("chord", 97)]).slice(0, 3)).toEqual(["trill", "chord", "jack"]);
  });
});

describe("textagePagePath", () => {
  it("難易度の指定を落とす", () => {
    expect(textagePagePath("10/innocent.html?1AC00")).toBe("10/innocent.html");
    expect(textagePagePath("10/_kanji.html")).toBe("10/_kanji.html");
  });
  it("譜面ページでないものは null", () => {
    expect(textagePagePath("")).toBeNull();
    expect(textagePagePath("https://example.com/1/a.html")).toBeNull();
    expect(textagePagePath("../a.html")).toBeNull();
  });
});

describe("parseSections", () => {
  it("文字列で返る DB（MariaDB）でも配列にする", () => {
    const sections = [{ from: 1, to: 2, strength: 90 }];
    expect(parseSections(sections)).toEqual(sections);
    expect(parseSections(JSON.stringify(sections))).toEqual(sections);
  });
});
