import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Note } from "@bpim/textage";

const parseChart = vi.hoisted(() => vi.fn());
vi.mock("@bpim/textage", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@bpim/textage")>()),
  parseChart,
}));

const patternFocuses = vi.hoisted(() => vi.fn());
vi.mock("@/lib/tickets/patternFocus", () => ({ FOCUS_SLOTS: 3, patternFocuses }));

const analyzeChart = vi.hoisted(() => vi.fn(() => ({ notes: { gachi: [1, 2, 3] } })));
vi.mock("@bpim/chart-detect", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@bpim/chart-detect")>()),
  analyzeChart,
}));

import { patternForLookup, rankChartPatterns } from "@/lib/tickets/songPatterns";

/** 100 ms おきに、レーン 1〜7 を 1 つずつ順に押す小さな譜面 */
function stairsChart(count: number) {
  const notes: Note[] = Array.from({ length: count }, (_, i) => ({
    index: i + 1,
    measure: 0,
    pos: i * 100,
    lane: (i % 7) + 1,
    abs: i * 100,
    ms: i * 100,
  }));
  return { notes, holds: [] };
}

describe("patternForLookup", () => {
  it("1P はチケット番号のまま引くこと", () => {
    expect(patternForLookup("2641753", "1P")).toBe("2641753");
  });

  it("2P はチケット番号を左右逆にして引くこと", () => {
    expect(patternForLookup("2641753", "2P")).toBe("3571462");
  });
});

describe("rankChartPatterns", () => {
  beforeEach(() => {
    parseChart.mockReset();
    patternFocuses.mockReset().mockReturnValue([]);
  });

  it("ノーツ数が楽曲マスタと合わない譜面は行を作らないこと", () => {
    parseChart.mockReturnValue(stairsChart(14));
    const result = rankChartPatterns("<html>", { songId: 1, difficulty: "ANOTHER", notes: 15 });
    expect(result).toEqual({ ok: false, reason: "notes 14 (textage) != 15 (songs)" });
  });

  it("知らない難易度は譜面を読まずに断ること", () => {
    const result = rankChartPatterns("<html>", { songId: 1, difficulty: "EXTRA", notes: 14 });
    expect(result.ok).toBe(false);
    expect(parseChart).not.toHaveBeenCalled();
  });

  it("5040 通りすべての並びに、点・順位・topRatio・z を付けること", () => {
    parseChart.mockReturnValue(stairsChart(14));
    const result = rankChartPatterns("<html>", { songId: 7, difficulty: "HYPER", notes: 14 });
    if (!result.ok) throw new Error(result.reason);

    expect(parseChart).toHaveBeenCalledWith("<html>", "HYPER");
    expect(result.rows).toHaveLength(5040);
    expect(new Set(result.rows.map((r) => r.pattern)).size).toBe(5040);
    expect(result.rows.every((r) => r.songId === 7)).toBe(true);

    const best = result.rows.reduce((a, b) => (b.score > a.score ? b : a));
    expect(best.patternRank).toBe(1);
    for (const r of result.rows) {
      const higher = result.rows.filter((o) => o.score > r.score).length;
      const atLeast = result.rows.filter((o) => o.score >= r.score).length;
      expect(r.patternRank).toBe(higher + 1);
      expect(r.topRatio).toBeCloseTo(atLeast / 5040, 12);
    }
  });

  it("重視する要素ごとに、その要素のノーツを重くした順位を付け、要素を slot の順に返すこと", () => {
    parseChart.mockReturnValue(stairsChart(14));
    patternFocuses.mockReturnValue([
      { element: "trill", notes: [1, 2, 3], margin: 20 },
      { element: "scratch", notes: [], margin: -20 },
    ]);
    const result = rankChartPatterns("<html>", { songId: 7, difficulty: "HYPER", notes: 14 });
    if (!result.ok) throw new Error(result.reason);

    expect(result.focus).toEqual([
      { songId: 7, slot: 1, element: "trill", margin: 20 },
      { songId: 7, slot: 2, element: "scratch", margin: -20 },
    ]);
    expect(result.rows.every((r) => r.focusRank1 !== null && r.focusRank2 !== null && r.focusRank3 === null)).toBe(true);
    // 印のない要素（ノーツが空）は、全体と同じ順位になる
    expect(result.rows.every((r) => r.focusRank2 === r.patternRank && r.focusTopRatio2 === r.topRatio)).toBe(true);
    // 重視したノーツがあれば、全体とは違う順位になる並びがある
    expect(result.rows.some((r) => r.focusRank1 !== r.patternRank)).toBe(true);
  });

  it("重視する要素がない譜面は、focus を空にし、要素ごとの順位を null にすること", () => {
    parseChart.mockReturnValue(stairsChart(14));
    const result = rankChartPatterns("<html>", { songId: 7, difficulty: "HYPER", notes: 14 });
    if (!result.ok) throw new Error(result.reason);
    expect(result.focus).toEqual([]);
    expect(result.rows[0]).toMatchObject({ focusRank1: null, focusTopRatio1: null });
  });

  it("鍵盤のノーツのうちガチ押しのノーツの割合を返すこと", () => {
    parseChart.mockReturnValue(stairsChart(14));
    const result = rankChartPatterns("<html>", { songId: 7, difficulty: "HYPER", notes: 14 });
    if (!result.ok) throw new Error(result.reason);
    expect(result.gachiRatio).toBeCloseTo(3 / 14);
  });
});
