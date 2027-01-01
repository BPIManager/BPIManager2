import { describe, expect, it } from "vitest";
import type { Chart, Note } from "@bpim/textage";
import { buildTempo } from "@bpim/textage";
import { buildHitGuide } from "@/lib/tickets/hitGuide";

type Measure = [pos: number, lanes: number[]][];

function makeChart(measures: Measure[]): Chart {
  const msPerPos = 60000 / 202 / 32;
  let index = 0;
  const notes: Note[] = measures.flatMap((chords, m) =>
    chords.flatMap(([pos, lanes]) => lanes.map((lane) => ({ index: ++index, measure: m + 1, pos, lane, abs: m * 128 + pos, ms: (m * 128 + pos) * msPerPos }))),
  );
  return {
    title: "t", artist: "a", bpm: "202", notesDeclared: notes.length,
    measureLens: Object.fromEntries(measures.map((_, m) => [m + 1, 128])),
    measureMs: Object.fromEntries(measures.map((_, m) => [m + 1, m * 128 * msPerPos])),
    tempo: buildTempo(202, []),
    notes, holds: [],
  };
}

const alternate = (a: number[], b: number[]): Measure => Array.from({ length: 16 }, (_, i) => [i * 8, i % 2 === 0 ? a : b]);
/** VOX UP の曲頭（1 番目が皿+1+6、4 番目が 2+4） */
const INTRO: Measure = [[0, [0, 1, 6]], [16, [0, 1, 6]], [32, [0, 1, 6]], [40, [2, 4]], [48, [5, 6]], [64, [1, 5]], [80, [0, 1, 7]], [96, [5]], [112, [0, 1, 7]]];
const HARD = alternate([1, 7], [3, 5]);
const chart = makeChart([INTRO, HARD, HARD]);
const rRandom = (side: "1P" | "2P", c = chart) => buildHitGuide(c, { side, limit: 1 }).rRandom!;
const patternsOf = (r: ReturnType<typeof rRandom>) => r.starts.flatMap((s) => s.patterns.map((p) => ({ ...p, lanes: s.lanes })));

describe("rRandom", () => {
  it("曲の最初の同時押しが降ってくるレーンごとに、12 通りを良い順にまとめる", () => {
    const r = rRandom("1P");
    expect(r.startChord).toEqual({ look: "1小節目の1番目", notes: "皿+1+6", isFirstNote: true });
    expect(patternsOf(r)).toHaveLength(12);
    const at = (lanes: string) => r.starts.find((s) => s.lanes === lanes)!.patterns.map((p) => p.pattern).sort();
    expect(at("皿+4+6")).toEqual(["3456712", "4321765"]);
    expect(at("皿+5+7")).toEqual(["2345671", "5432176"]);
    const best = r.starts.map((s) => s.patterns[0]!.exGain);
    expect(best).toEqual([...best].sort((a, b) => b - a));
  });

  it("同じレーンに残った候補は、次に見る音のレーンで見分けられる", () => {
    const r = rRandom("1P");
    const group = r.starts.find((s) => s.lanes === "皿+4+6")!;
    expect(group.nextCheck).toEqual({ look: "1小節目の4番目", notes: "2+4" });
    expect(Object.fromEntries(group.patterns.map((p) => [p.pattern, p.nextLanes]))).toEqual({ "3456712": "2+7", "4321765": "1+3" });
  });

  it("難所の形が左右に分かれない配置は、当たりにしない", () => {
    const r = rRandom("1P");
    expect(r.hardFigure).toEqual({ keys: "1・7 ⇄ 3・5", measures: "2-3" });
    const all = patternsOf(r);
    expect(all.find((p) => p.pattern === "3456712")).toMatchObject({ tier: "当たり", hardAlternates: true });
    expect(all.find((p) => p.pattern === "4321765")).toMatchObject({ hardAlternates: false });
    for (const p of all.filter((x) => x.tier === "当たり")) expect(p).toMatchObject({ hardAlternates: true });
    expect(r.tierPercent.当たり + r.tierPercent.妥協 + r.tierPercent.見送り).toBeCloseTo(100, 0);
  });

  it("2P は左右逆の配置が同じ点になり、レーンは画面の番号で返す", () => {
    const [p1, p2] = [patternsOf(rRandom("1P")), patternsOf(rRandom("2P"))];
    for (const p of p1) {
      const mirrored = p2.find((x) => x.pattern === [...p.pattern].reverse().join(""))!;
      expect(mirrored).toMatchObject({ exGain: p.exGain, tier: p.tier });
    }
    expect(p2.find((p) => p.pattern === "2176543")).toMatchObject({ lanes: "皿+2+4", tier: "当たり" });
  });

  it("皿だけで始まる譜面は、最初に鍵盤が来る所を見る", () => {
    const r = rRandom("1P", makeChart([[[0, [0]], [32, [1, 6]], [64, [2, 4]]], HARD]));
    expect(r.startChord).toEqual({ look: "1小節目の2番目", notes: "1+6", isFirstNote: false });
  });

  it("難所に得な形がなければ、点だけで決める", () => {
    const r = rRandom("1P", makeChart([[[0, [1]], [64, [2]]]]));
    expect(r.hardFigure).toBeNull();
    expect(patternsOf(r).every((p) => p.hardAlternates === null)).toBe(true);
  });
});
