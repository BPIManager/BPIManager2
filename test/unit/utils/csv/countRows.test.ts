import { describe, expect, it } from "vitest";
import { countCsvRows } from "@/utils/csv/countRows";

describe("countCsvRows", () => {
  it("見出し行と空行を除いて数える", () => {
    expect(countCsvRows("タイトル,EX\r\nA,1\r\nB,2\r\n\r\n")).toBe(2);
  });
  it("見出し行が無ければすべて数える", () => {
    expect(countCsvRows("2026/04/20,1,2\n2026/04/18,3,4", false)).toBe(2);
  });
  it("空・見出しだけなら 0", () => {
    expect(countCsvRows("")).toBe(0);
    expect(countCsvRows("タイトル,EX")).toBe(0);
  });
});
