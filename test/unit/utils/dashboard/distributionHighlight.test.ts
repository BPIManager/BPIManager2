import { describe, expect, it } from "vitest";
import {
  bandLabel,
  peakBand,
  rankAtLeast,
  singleBand,
} from "@/utils/dashboard/distributionHighlight";

const ranks = (aa: number, aaa: number, max: number) => [
  { label: "A", count: 5 },
  { label: "AA", count: aa },
  { label: "AAA", count: aaa },
  { label: "MAX-", count: max },
];

describe("rankAtLeast", () => {
  it("指定したランク以上を合計する", () => {
    expect(rankAtLeast(ranks(10, 4, 1), "AAA")).toEqual({
      from: "AAA",
      labels: ["AAA", "MAX-"],
      count: 5,
      total: 20,
      percent: 25,
    });
  });
  it("AAA が 0 曲でも MAX- があれば AAA 以上のまま数える", () => {
    expect(rankAtLeast(ranks(10, 0, 1), "AAA")).toMatchObject({
      from: "AAA",
      count: 1,
    });
  });
  it("該当が無ければ、曲のあるいちばん上のランクまで下げる", () => {
    expect(rankAtLeast(ranks(10, 0, 0), "AAA")).toMatchObject({
      from: "AA",
      count: 10,
    });
  });
  it("曲が無ければ null", () => {
    expect(rankAtLeast([{ label: "A", count: 0 }], "AAA")).toBeNull();
  });
});

describe("peakBand / singleBand", () => {
  it("いちばん多い区間を返す。同数なら先の区間", () => {
    expect(peakBand(ranks(7, 7, 1))).toMatchObject({
      labels: ["AA"],
      count: 7,
    });
    expect(peakBand([{ label: "A", count: 0 }])).toBeNull();
  });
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
