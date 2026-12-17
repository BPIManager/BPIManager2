import { describe, expect, it } from "vitest";
import { elementHighlights, keepsLaneOrder, mainElements, tallyElements } from "@/lib/videoAnalysis/analysis/elements";
import { emptyTally, exRate } from "@/lib/videoAnalysis/analysis/tally";
import type { Analysis, JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { ElementTally, Tally } from "@/types/videoAnalysis/summary";

/** BPM 150 の 16 分（100ms 間隔）で、lanes の順に 1 ノーツずつ流れる譜面 */
function chartOf(lanes: number[]): Chart {
  const notes = lanes.map((lane, i): Note => ({ index: i + 1, measure: 1 + Math.floor(i / 16), pos: (i % 16) * 8, lane, abs: 128 + i * 8, ms: 1600 + i * 100 }) as Note);
  const measures = Array.from({ length: Math.ceil(lanes.length / 16) + 1 }, (_, i) => i + 1);
  return {
    notes,
    holds: [],
    measureLens: Object.fromEntries(measures.map((m) => [m, 128])),
    measureMs: Object.fromEntries(measures.map((m) => [m, m * 1600])),
    tempo: { ms: [0], bpm: [150], pos: [0] },
  } as unknown as Chart;
}

const analysisOf = (judged: Partial<JudgedNote>[]): Analysis => ({ judged: new Map(judged.map((j) => [j.index!, j as JudgedNote])) }) as Analysis;

const tally = (over: Partial<Tally>): Tally => ({ ...emptyTally(), ...over });

const stairs = chartOf(Array.from({ length: 64 }, (_, i) => (i % 7) + 1));

describe("tallyElements", () => {
  it("要素に数えたノーツの判定だけを集計する", () => {
    const a = analysisOf(stairs.notes.map((n) => ({ index: n.index, judge: "gr", timing: "fast" })));
    const found = tallyElements(stairs, a, true).find((x) => x.element === "stairs")!;
    expect(found.tally.notes).toBeGreaterThan(0);
    expect(found.tally.gr).toBe(found.tally.notes);
    expect(found.tally.fast).toBe(found.tally.notes);
  });

  it("鍵盤の並びが譜面どおりでないときは、階段を出さない", () => {
    const names = tallyElements(stairs, analysisOf([]), false).map((x) => x.element);
    expect(names).not.toContain("stairs");
    expect(names).not.toContain("doubleStairs");
  });
});

describe("mainElements", () => {
  it("30 ノーツ以上の要素を、多い順に max 個", () => {
    const found = mainElements(stairs, true, 2);
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(2);
    for (const [i, x] of found.entries()) {
      expect(x.notes.length).toBeGreaterThanOrEqual(30);
      if (i > 0) expect(x.notes.length).toBeLessThanOrEqual(found[i - 1]!.notes.length);
    }
  });
});

describe("keepsLaneOrder", () => {
  it("正規と MIRROR だけが true", () => {
    expect(keepsLaneOrder({ perm: [1, 2, 3, 4, 5, 6, 7], noteLanes: null })).toBe(true);
    expect(keepsLaneOrder({ perm: [7, 6, 5, 4, 3, 2, 1], noteLanes: null })).toBe(true);
    expect(keepsLaneOrder({ perm: [2, 3, 4, 5, 6, 7, 1], noteLanes: null })).toBe(false);
    expect(keepsLaneOrder({ perm: [1, 2, 3, 4, 5, 6, 7], noteLanes: [1] })).toBe(false);
  });
});

describe("elementHighlights", () => {
  const total = tally({ notes: 1000, gr: 200 });

  it("全体より EX スコア率が低い要素を、差の大きい順に 2 つまで出す", () => {
    const elements: ElementTally[] = [
      { element: "chord", tally: tally({ notes: 100, gr: 30 }) },
      { element: "jack", tally: tally({ notes: 100, poor: 30 }) },
      { element: "trill", tally: tally({ notes: 100, gd: 20 }) },
      { element: "scratch", tally: tally({ notes: 100 }) },
    ];
    expect(elementHighlights(elements, total)).toEqual([
      { kind: "element", element: "jack", rate: 0.7, overall: exRate(total) },
      { kind: "element", element: "trill", rate: 0.8, overall: exRate(total) },
    ]);
  });

  it("ノーツが 30 未満の要素と、差の小さい要素は出さない", () => {
    const elements: ElementTally[] = [
      { element: "jack", tally: tally({ notes: 29, poor: 29 }) },
      { element: "chord", tally: tally({ notes: 100, gr: 22 }) },
    ];
    expect(elementHighlights(elements, total)).toEqual([]);
  });
});
