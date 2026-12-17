import { describe, expect, it } from "vitest";
import { elementHighlights, elementNotes, keepsLaneOrder, mainElements, playedChart, tallyElements } from "@/lib/videoAnalysis/analysis/elements";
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

const REGULAR = { perm: [1, 2, 3, 4, 5, 6, 7], noteLanes: null };
const SHUFFLED = { perm: [2, 3, 4, 5, 6, 7, 1], noteLanes: null };

const stairs = chartOf(Array.from({ length: 64 }, (_, i) => (i % 7) + 1));

describe("tallyElements", () => {
  it("要素に数えたノーツの判定だけを集計する", () => {
    const a = analysisOf(stairs.notes.map((n) => ({ index: n.index, judge: "gr", timing: "fast" })));
    const found = tallyElements(stairs, a, REGULAR).find((x) => x.element === "stairs")!;
    expect(found.tally.notes).toBeGreaterThan(0);
    expect(found.tally.gr).toBe(found.tally.notes);
    expect(found.tally.fast).toBe(found.tally.notes);
  });

  it("鍵盤の並びが譜面どおりでないときは、階段を出さない", () => {
    const names = tallyElements(stairs, analysisOf([]), SHUFFLED).map((x) => x.element);
    expect(names).not.toContain("stairs");
    expect(names).not.toContain("doubleStairs");
  });
});

describe("elementNotes", () => {
  it("S-RANDOM は、流れてきたレーンに並べ替えた譜面で解析する", () => {
    // 譜面は 1 鍵の連打、画面では階段
    const jack = chartOf(Array.from({ length: 64 }, () => 1));
    const found = elementNotes(jack, { perm: REGULAR.perm, noteLanes: stairs.notes.map((n) => n.lane) }).map((x) => x.element);
    expect(found).toContain("stairs");
    expect(found).not.toContain("jack");
  });

  it("ある小節が曲の 30% に満たない要素は出さない", () => {
    // 階段 1 小節のあとに、1 小節 1 ノーツが 9 小節続く
    const run = chartOf(Array.from({ length: 16 }, (_, i) => (i % 7) + 1));
    const rest = Array.from({ length: 9 }, (_, i) => ({ ...run.notes[0]!, index: 100 + i, measure: 2 + i, pos: 0, abs: 256 + i * 128, ms: 3200 + i * 1600 }));
    const measures = Array.from({ length: 11 }, (_, i) => i + 1);
    const chart = {
      ...run,
      notes: [...run.notes, ...rest],
      measureLens: Object.fromEntries(measures.map((m) => [m, 128])),
      measureMs: Object.fromEntries(measures.map((m) => [m, m * 1600])),
    } as Chart;
    expect(elementNotes(run, REGULAR).map((x) => x.element)).toContain("stairs");
    expect(elementNotes(chart, REGULAR).map((x) => x.element)).not.toContain("stairs");
  });

  it("物量は、密度の高い小節のノーツを数える", () => {
    const dense = chartOf(Array.from({ length: 128 }, (_, i) => (i % 7) + 1));
    const chart = { ...dense, notes: dense.notes.map((n) => ({ ...n, ms: 1600 + (n.ms - 1600) / 2 })), measureMs: Object.fromEntries(Object.keys(dense.measureLens).map((m) => [m, 800 + Number(m) * 800])) } as Chart;
    const found = elementNotes(chart, REGULAR).find((x) => x.element === "density");
    expect(found?.notes.length).toBe(128);
  });
});

describe("mainElements", () => {
  it("30 ノーツ以上の要素を、多い順に max 個", () => {
    const found = mainElements(stairs, REGULAR, 2);
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(2);
    for (const [i, x] of found.entries()) {
      expect(x.notes.length).toBeGreaterThanOrEqual(30);
      if (i > 0) expect(x.notes.length).toBeLessThanOrEqual(found[i - 1]!.notes.length);
    }
  });
});

describe("playedChart", () => {
  it("レーンが分からないノーツは、同じ位置の空いた鍵盤に置き、CN もノーツと一緒に移す", () => {
    const base = chartOf([1, 2]);
    const [a, b] = base.notes;
    const chart = { ...base, notes: [a!, { ...b!, abs: a!.abs }], holds: [{ lane: 1, start: { abs: a!.abs }, end: { abs: a!.abs + 8 } }] } as unknown as Chart;
    const played = playedChart(chart, { perm: REGULAR.perm, noteLanes: [2, null] });
    expect(played.notes.map((n) => [n.index, n.lane])).toEqual([[2, 1], [1, 2]]);
    expect(played.holds[0]!.lane).toBe(2);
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
