import { describe, it, expect, vi, beforeEach } from "vitest";

const analyzeChart = vi.hoisted(() => vi.fn());
const summarizeChart = vi.hoisted(() => vi.fn());
const rankMeasures = vi.hoisted(() => vi.fn());
vi.mock("@bpim/chart-detect", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@bpim/chart-detect")>()),
  analyzeChart,
  summarizeChart,
  rankMeasures,
}));

import { FOCUS_MARGIN, marginOf, patternFocuses, prefersFocus } from "@/lib/tickets/patternFocus";

const summary = (element: string, strength: number, average: number, share: number, main: boolean) => ({ element, strength, average, share, main, sections: [] });

/** 小節 1・2 に 2 つずつノーツがある譜面 */
const chart = {
  notes: [1, 2, 3, 4].map((index) => ({ index, measure: index <= 2 ? 1 : 2, pos: 0, lane: 1, abs: index, ms: index })),
  holds: [],
  measureLens: {},
  measureMs: {},
  tempo: { ms: [0], bpm: [150] },
};

describe("patternFocuses", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    analyzeChart.mockReturnValue({ measures: [1, 2], measureMs: [0, 1000], values: {}, notes: { trill: [1, 2], scratch: [3], jack: [4] } });
  });

  it("主な要素を、位置と強い小節の割合の順に最大 3 つ返すこと", () => {
    summarizeChart.mockReturnValue([
      summary("scratch", 90, 80, 0.1, true),
      summary("trill", 99, 95, 0.2, true),
      summary("jack", 99, 99, 0.5, false),
    ]);
    expect(patternFocuses(chart as never)).toEqual([
      { element: "trill", notes: [1, 2], margin: 103 - 114 },
      { element: "scratch", notes: [3], margin: 88 - 114 },
    ]);
  });

  it("主な要素がなければ、ピークを除くいちばん強い要素 1 つを返すこと", () => {
    summarizeChart.mockReturnValue([
      summary("peak", 100, 100, 0.9, false),
      summary("jack", 60, 50, 0, false),
      summary("trill", 40, 30, 0, false),
    ]);
    expect(patternFocuses(chart as never)).toEqual([{ element: "jack", notes: [4], margin: 55 - 35 }]);
  });

  it("物量など、ノーツに印のない要素は、その要素が強い小節のノーツを使うこと", () => {
    summarizeChart.mockReturnValue([summary("density", 95, 90, 0.3, true)]);
    rankMeasures.mockReturnValue({ density: [50, 90] });
    expect(patternFocuses(chart as never)).toEqual([{ element: "density", notes: [3, 4], margin: 101.5 }]);
  });
});

describe("marginOf", () => {
  it("同じ系統の要素（皿と皿複合など）とピークは比べる相手から外すこと", () => {
    const rows = [
      summary("scratch", 100, 100, 0, true),
      summary("scratchMix", 99, 99, 0, true),
      summary("peak", 100, 100, 0, false),
      summary("trill", 80, 80, 0, false),
    ];
    expect(marginOf(rows[0] as never, rows as never)).toBe(20);
  });
});

describe("prefersFocus", () => {
  it("並びで楽になる要素で、差が FOCUS_MARGIN 以上なら要素を重視すること", () => {
    expect(prefersFocus({ element: "trill", margin: FOCUS_MARGIN })).toBe(true);
    expect(prefersFocus({ element: "trill", margin: FOCUS_MARGIN - 0.1 })).toBe(false);
  });

  it("物量・ソフラン・ズレ・ディレイは、差が大きくても譜面全体で見ること", () => {
    for (const element of ["density", "soflan", "zure", "delay"] as const) {
      expect(prefersFocus({ element, margin: 100 })).toBe(false);
    }
  });
});
