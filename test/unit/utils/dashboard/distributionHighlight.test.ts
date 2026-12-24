import { describe, expect, it } from "vitest";
import {
  bandLabel,
  bandAtLeast,
  singleBand,
} from "@/utils/dashboard/distributionHighlight";

const ranks = (aa: number, aaa: number, max: number) => [
  { label: "A", count: 5 },
  { label: "AA", count: aa },
  { label: "AAA", count: aaa },
  { label: "MAX-", count: max },
];

describe("bandAtLeast", () => {
  it("指定したランク以上を合計する", () => {
    expect(bandAtLeast(ranks(10, 4, 1), "AAA")).toEqual({
      from: "AAA",
      labels: ["AAA", "MAX-"],
      count: 5,
      total: 20,
      percent: 25,
    });
  });
  it("AAA が 0 曲でも MAX- があれば AAA 以上のまま数える", () => {
    expect(bandAtLeast(ranks(10, 0, 1), "AAA")).toMatchObject({
      from: "AAA",
      count: 1,
    });
  });
  it("該当が無ければ、曲のあるいちばん上のランクまで下げる", () => {
    expect(bandAtLeast(ranks(10, 0, 0), "AAA")).toMatchObject({
      from: "AA",
      count: 10,
    });
  });
  it("BPI の分布でも、0 以上の区間をまとめる", () => {
    const bpi = [
      { label: "<-10", count: 2 },
      { label: "-10", count: 3 },
      { label: "0", count: 4 },
      { label: "10", count: 1 },
    ];
    expect(bandAtLeast(bpi, "0")).toMatchObject({
      from: "0",
      labels: ["0", "10"],
      count: 5,
      percent: 50,
    });
  });
  it("曲が無ければ null", () => {
    expect(bandAtLeast([{ label: "A", count: 0 }], "AAA")).toBeNull();
  });
});

describe("singleBand", () => {
  it("分布が空でも割合は 0 になる", () => {
    expect(singleBand([], "34")).toMatchObject({ count: 0, percent: 0 });
  });
});

describe("bandLabel", () => {
  it.each([
    ["30", 10, "bpi", "BPI 30 〜 40"],
    ["90", 10, "bpi", "BPI 90 〜 100+"],
    ["<-10", 10, "bpi", "BPI < -10"],
    ["100+", 10, "bpi", "BPI 100+"],
    ["95", 10, "scoreRate", "95% 〜 100%"],
    ["100", 10, "scoreRate", "100%"],
    ["AAA", undefined, undefined, "AAA"],
  ] as const)("%s → %s", (label, step, unit, expected) => {
    expect(bandLabel(label, step, unit)).toBe(expected);
  });
});
