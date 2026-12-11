import { describe, it, expect, vi } from "vitest";
import { formatSection, topPercent } from "@/utils/songs/chartElements";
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
