import { describe, expect, it } from "vitest";
import type { Chart, Hold, Note } from "@bpim/textage";
import { buildTempo } from "@bpim/textage";
import { extractPresses, rankPatterns, scoreTable } from "@bpim/lane-ticket";
import { buildHitGuide, buildHitGuideFromScores } from "@/lib/tickets/hitGuide";
import { chartFigures, describeFigures, findFigures } from "@/lib/tickets/hitGuide/figures";
import { chartSvg, renderChartPng } from "@/lib/tickets/hitGuide/chartImage";
import { chartNotesText } from "@/lib/tickets/hitGuide/chartNotes";
import { measureTables } from "@/lib/tickets/hitGuide/measures";
import { gainsOf, SHAPES } from "@/lib/tickets/hitGuide/shapes";

/** 小節ごとの「位置 → レーン」から譜面を作る。BPM は 158（16 分 = 約 95 ms） */
function makeChart(measures: [pos: number, lanes: number[]][][], holds: Hold[] = []): Chart {
  const msPerPos = 60000 / 158 / 32;
  let index = 0;
  const notes: Note[] = measures.flatMap((chords, m) =>
    chords.flatMap(([pos, lanes]) => lanes.map((lane) => ({ index: ++index, measure: m + 1, pos, lane, abs: m * 128 + pos, ms: (m * 128 + pos) * msPerPos }))),
  );
  return {
    title: "t", artist: "a", bpm: "158", notesDeclared: notes.length,
    measureLens: Object.fromEntries(measures.map((_, m) => [m + 1, 128])),
    measureMs: Object.fromEntries(measures.map((_, m) => [m + 1, m * 128 * msPerPos])),
    tempo: buildTempo(158, []),
    notes, holds,
  };
}

const sixteenths = (lanes: number[]): [number, number[]][] => lanes.map((l, i) => [i * 8, [l]]);
const repeat = <T,>(x: T, n: number) => Array.from({ length: n }, () => x);

/** 冥に似せた譜面: 1 小節目に 2、2 小節目に 7→5→3→5、その後は 2 の連打の間に 3 と 5 が挟まる */
const mei = makeChart([
  [[0, [2]]],
  [[0, [7]], [32, [5]], [64, [3]], [96, [5]]],
  ...repeat(sixteenths([2, 3, 2, 5, 2, 3, 2, 5, 2, 3, 2, 5, 2, 3, 2, 5]), 8),
]);

describe("buildHitGuide", () => {
  const guide = buildHitGuide(mei, { side: "1P", limit: 5 });

  it("連打の 2 と、間に挟まる 3・5 が別の手に分かれるのを当たりとする", () => {
    for (const s of guide.hitShapes) {
      const hand = s.leftHand.includes(2) ? s.leftHand : s.rightHand;
      expect(hand).not.toContain(3);
      expect(hand).not.toContain(5);
    }
    const strictest = guide.ladder.at(-1)!;
    expect(strictest.hitPercent).toBeGreaterThan(guide.baseHitPercent * 2);
    expect(guide.clues.flatMap((c) => c.conditions)).toEqual(expect.arrayContaining(["2と3が別の手", "2と5が別の手"]));
  });

  it("条件を足すほど、当たり率は上がり、出る確率は下がる", () => {
    for (let i = 1; i < guide.ladder.length; i++) {
      expect(guide.ladder[i]!.hitPercent).toBeGreaterThan(guide.ladder[i - 1]!.hitPercent);
      expect(guide.ladder[i]!.chancePercent).toBeLessThan(guide.ladder[i - 1]!.chancePercent);
    }
  });

  it("2 は 1 小節目、3 と 5 は 2 小節目で判別できるとする", () => {
    const at = (lane: number) => guide.landmarks.find((m) => m.reveals.some((r) => r.lane === lane));
    expect(at(2)).toMatchObject({ measure: 1, notes: "2" });
    expect(at(3)).toMatchObject({ measure: 2, notes: "7→5→3→5" });
    expect(at(5)?.reveals.find((r) => r.lane === 5)?.look).toBe("2番目に単押し、この小節に2回");
  });

  it("差がつく小節に、判別にしか使わない 1・2 小節目を含めず、外側に来ると損な組も返す", () => {
    // 3〜10 小節目は同じノーツ列なので 1 つにまとまる
    expect(guide.decisiveMeasures.map((m) => m.measures)).toEqual(["3-10"]);
    expect(guide.decisiveMeasures[0]!.pairs[0]!.condition).toMatch(/^2と[35]が別の手$/);
    expect(guide.avoidOuterKeys.map((p) => p.keys)).toEqual(expect.arrayContaining([[2, 3], [2, 5]]));
  });

  it("点は rankPatterns と一致する（1P・2P とも）", () => {
    for (const side of ["1P", "2P"] as const) {
      const ranking = rankPatterns(extractPresses(mei), { side });
      for (const s of buildHitGuide(mei, { side, limit: 10 }).hitShapes) {
        const p = ranking.patterns.find((x) => x.pattern === s.example)!;
        expect(s.exGain).toBeCloseTo(p.score - ranking.mean, 0);
        expect(s.topPercent).toBeCloseTo(p.topRatio * 100, 1);
        // 左手の鍵盤が、例の並びの左側に来ている（1P は 3 つ、2P は 4 つ）
        expect([...s.example.slice(0, s.leftHand.length)].map(Number).sort()).toEqual(s.leftHand);
        expect(s.leftHand).toHaveLength(side === "1P" ? 3 : 4);
      }
    }
  });

  it("小節ごとの点の合計は、譜面全体の点になる", () => {
    const presses = extractPresses(mei);
    const base = scoreTable(presses);
    const tables = measureTables(mei, presses, base);
    const sum = SHAPES.map((_, i) => tables.reduce((s, t) => s + gainsOf(t.table)[i]!, 0));
    gainsOf(base).forEach((g, i) => expect(sum[i]).toBeCloseTo(g, 6));
  });

  it("配置で差が出ない譜面は flat とし、当たりの条件を作らない", () => {
    const flat = buildHitGuide(makeChart([[[0, [1]], [64, [2]]]]), { side: "1P", limit: 3 });
    expect(flat.spread.flat).toBe(true);
    expect(flat.clues).toEqual([]);
    expect(flat.ladder).toEqual([]);
    expect(flat.decisiveMeasures).toEqual([]);
  });

  it("小節範囲を重視すると、その範囲の配置が当たりになる", () => {
    // 1↔2・1↔3・2↔3 の 3 組は、2 つの手にすべては分けられない
    const trill = (a: number, b: number) => sixteenths(repeat([a, b], 8).flat());
    const chart = makeChart([...repeat(trill(1, 2), 4), ...repeat(trill(1, 3), 4), ...repeat(trill(2, 3), 2)]);
    const splits23 = (focus?: { from: number; to: number }) => {
      const { leftHand } = buildHitGuide(chart, { side: "1P", limit: 1, focus }).hitShapes[0]!;
      return leftHand.includes(2) !== leftHand.includes(3);
    };
    expect(splits23()).toBe(false);
    expect(splits23({ from: 9, to: 10 })).toBe(true);
    const gainOf = (focus?: { from: number; to: number }) => {
      const { figures } = buildHitGuide(chart, { side: "1P", limit: 1, focus });
      return figures.find((f) => /^(2 ⇄ 3|3 ⇄ 2)$/.test(f.keys))!.whenAlternating!.averageExGain;
    };
    expect(gainOf({ from: 9, to: 10 })).toBeGreaterThan(gainOf());
  });

  it("表示では省く後半だけが違う小節を、同じ小節としてまとめない", () => {
    const fast = (tail: number[]): [number, number[]][] => [...repeat([2, 3], 8).flat(), ...tail].map((l, i) => [i * 6, [l]]);
    const a = fast([2, 3, 2, 3]);
    const b = fast([5, 7, 5, 7]);
    const { decisiveMeasures } = buildHitGuide(makeChart([a, b, a, b]), { side: "1P", limit: 1 });
    expect(decisiveMeasures.map((m) => m.measures).sort()).toEqual(["1, 3", "2, 4"]);
    expect(decisiveMeasures[0]!.notes).toContain("ほか4か所");
  });
});

describe("oneHandChords", () => {
  // 1+4 と 4+7 の往復が難所の譜面。序盤の 2 小節目に、2 枚目の皿と同時の 1+4+7 がある
  const slide = [[1, 4], [2, 5], [3, 6], [4, 7], [3, 6], [2, 5]];
  const chart = makeChart([
    [[0, [3]], [64, [0, 2]]],
    [[0, [5]], [64, [0, 1, 4, 7]]],
    ...repeat(Array.from({ length: 16 }, (_, i): [number, number[]] => [i * 8, slide[i % 6]!]), 8),
  ]);

  it("片手にまとまれば当たりの見込みが上がる同時押しを、皿の枚数付きで返す", () => {
    const chord = buildHitGuide(chart, { side: "1P", limit: 1 }).oneHandChords.find((c) => c.chord === "1+4+7")!;
    expect(chord).toMatchObject({ measure: 2, look: "2小節目の2番目（譜面の頭から2枚目の皿と同時）", notes: "5→皿+1+4+7" });
    expect(chord.onOneHand.hitPercent).toBeGreaterThan(20);
    // 3 鍵が片手に来る確率: (1 + C(4,3)) / 35
    expect(chord.onOneHand.chancePercent).toBe(14.3);
  });

  it("4 つ押しは、片手にまとまる確率が低すぎるので使わない", () => {
    const four = makeChart([[[0, [1, 4, 5, 7]]], ...repeat(slide.map((l, i): [number, number[]] => [i * 8, l]), 8)]);
    expect(buildHitGuide(four, { side: "1P", limit: 1 }).oneHandChords.every((c) => c.chord !== "1+4+5+7")).toBe(true);
  });

  it("2P では左右の手の値が入れ替わる", () => {
    const of = (side: "1P" | "2P") => buildHitGuide(chart, { side, limit: 1 }).oneHandChords.find((c) => c.chord === "1+4+7")!;
    expect(of("2P").onLeftHand).toEqual(of("1P").onRightHand);
    expect(of("2P").onRightHand).toEqual(of("1P").onLeftHand);
  });

  it("後半にしか出ない同時押しは、判別に使わない", () => {
    const late = makeChart([...repeat([[0, [3]]] as [number, number[]][], 10), ...repeat(slide.map((l, i): [number, number[]] => [i * 8, l]), 6)]);
    expect(buildHitGuide(late, { side: "1P", limit: 1 }).oneHandChords).toEqual([]);
  });
});

describe("figures", () => {
  const chords = (a: number[], b: number[]): [number, number[]][] => Array.from({ length: 16 }, (_, i) => [i * 8, i % 2 === 0 ? a : b]);

  it("二重トリルは、交互押しになる条件とオプション別の確率を付ける", () => {
    // 1+3 ⇄ 2+4。正規は 1・2・3 が同じ手なので交互にならない
    const [f] = chartFigures(makeChart(repeat(chords([1, 3], [2, 4]), 2)), "1P", 5);
    expect(f).toMatchObject({ name: "二重トリル", keys: "1・3 ⇄ 2・4", measures: "1-2", presses: 32, alternatesWhen: "1・3と2・4が別々の手に分かれる" });
    // 皿側の手に片方の 2 鍵と、残り 5・6・7 のどれか: 2 × 3 / 35
    expect(f!.alternatingPercent).toEqual({ 正規: 0, MIRROR: 0, "R-RANDOM": 0, RANDOM: 17.1 });
  });

  it("並びを保つ R-RANDOM のほうが分かれやすい形は、R-RANDOM の確率が高くなる", () => {
    const [f] = chartFigures(makeChart([chords([1, 2], [4, 5])]), "1P", 5);
    expect(f!.alternatingPercent["R-RANDOM"]).toBeGreaterThan(f!.alternatingPercent.RANDOM);
    expect(f!.alternatingPercent.正規).toBe(100);
  });

  it("交互押しになっても得をしない形は、当たりと言えないことが数字でわかり、後ろに並ぶ", () => {
    // 2⇄4 と 2⇄5・4⇄5 は同時には分けられず、回数の少ない 2⇄4 が割を食う
    const trill = (a: number, b: number) => chords([a], [b]);
    const figures = chartFigures(makeChart([...repeat(trill(2, 5), 4), ...repeat(trill(4, 5), 4), trill(2, 4)]), "1P", 5);
    expect(figures.at(-1)).toMatchObject({ keys: "2 ⇄ 4" });
    expect(figures.at(-1)!.whenAlternating!.averageExGain).toBeLessThan(0);
    expect(figures[0]!.whenAlternating!.averageExGain).toBeGreaterThan(0);
  });

  it("2P は皿側の手が 5・6・7 番になる", () => {
    const chart = makeChart([chords([3], [4])]);
    expect(chartFigures(chart, "1P", 5)[0]).toMatchObject({ name: "トリル", alternatingPercent: { 正規: 100, MIRROR: 0 } });
    expect(chartFigures(chart, "2P", 5)[0]).toMatchObject({ alternatingPercent: { 正規: 0, MIRROR: 100 } });
  });

  it("連打の間に別の鍵盤が挟まる形は、軸としてまとめる", () => {
    expect(chartFigures(mei, "1P", 5)).toMatchObject([{ name: "軸", keys: "2 ⇄ 3・5", measures: "3-10", example: "2→3→2→5→2→3→2→5" }]);
  });

  it("階段や乱打に続くトリルは、トリルの所だけを取り出す", () => {
    const figures = findFigures(makeChart([sixteenths([1, 2, 3, 4, 5, 2, 6, 7, 1, 3, 5, 4, 5, 4])]), 5);
    expect(figures).toMatchObject([{ name: "トリル", groups: [[5], [4]], presses: 4, example: "5→4→5→4" }]);
  });

  it("二重トリルの終わりに 1 打だけ違う押しが混ざっても、二重トリルとする", () => {
    const run = [...chords([1, 7], [3, 5]).slice(0, 12), [96, [1]] as [number, number[]], [104, [3]] as [number, number[]]];
    expect(findFigures(makeChart([run]), 5)).toMatchObject([{ name: "二重トリル", groups: [[1, 7], [3, 5]] }]);
  });

  it("階段と、間のあいた打鍵は形とみなさない", () => {
    expect(findFigures(makeChart([sixteenths([1, 2, 3, 4, 5, 6, 7])]), 5)).toEqual([]);
    expect(findFigures(makeChart([[0, 32, 64, 96].map((p, i): [number, number[]] => [p, [1 + (i % 2)]])]), 5)).toEqual([]);
  });

  it("どの配置でも左右に分けられない形は、条件を null にする", () => {
    const noGain = SHAPES.map(() => 0);
    const wide = { groups: [[1, 2, 3, 4], [5, 6, 7]] as [number[], number[]], name: "x", example: "", presses: 8, measures: [1] };
    expect(describeFigures([wide], "1P", noGain)[0]!.alternatesWhen).not.toBeNull();
    expect(describeFigures([{ ...wide, groups: [[1, 2, 3, 4, 5], [6, 7]] }], "1P", noGain)[0]).toMatchObject({ alternatesWhen: null, whenAlternating: null });
  });
});

describe("buildHitGuideFromScores", () => {
  it("保存した点からでも、譜面から作ったものと同じ当たりになる", () => {
    const ranking = rankPatterns(extractPresses(mei));
    const scores = new Map(ranking.patterns.map((p) => [p.pattern, p.score - ranking.mean]));
    const fromScores = buildHitGuideFromScores(scores, { side: "2P", limit: 5 })!;
    const fromChart = buildHitGuide(mei, { side: "2P", limit: 5 });
    expect(fromScores.hitShapes).toEqual(fromChart.hitShapes);
    expect(fromScores.ladder).toEqual(fromChart.ladder);
  });

  it("並びがそろっていなければ null", () => {
    expect(buildHitGuideFromScores(new Map(), { side: "1P", limit: 5 })).toBeNull();
  });
});

describe("chartNotesText", () => {
  it("位置と鍵盤を返し、配置を渡すと画面上の番号になる", () => {
    expect(chartNotesText(mei, 2, 2)).toEqual([{ measure: 2, length: 128, bpm: [158], notes: "0:7 32:5 64:3 96:5", holds: [] }]);
    // 2641753: 7 は画面の 5 番、5 は 6 番、3 は 7 番
    expect(chartNotesText(mei, 2, 2, "2641753")[0]!.notes).toBe("0:5 32:6 64:7 96:6");
  });

  it("CN は押す所だけを載せ、区間は holds に入れる", () => {
    const at = (pos: number) => ({ measure: 1, pos, abs: pos, ms: pos });
    const chart = makeChart([[[0, [0, 4]], [64, [4]]]], [{ lane: 4, kind: "cn", hell: false, start: at(0), end: at(64), head: 2, tail: 3 }]);
    expect(chartNotesText(chart, 1, 1)[0]).toMatchObject({ notes: "0:皿+4", holds: ["4 CN 1小節目0〜1小節目64"] });
  });
});

describe("chartImage", () => {
  const chart = makeChart([[[0, [1, 4, 7]], [64, [1]]], [[0, [2]]]]);
  const svg = (o: { pattern?: string; side?: "1P" | "2P"; highlight?: number[]; to?: number; label?: string } = {}, c = chart) =>
    chartSvg(c, { side: o.side ?? "1P", ranges: [{ label: o.label ?? "判別箇所", from: 1, to: o.to ?? 1, highlight: o.highlight ?? [] }], patterns: [{ label: "a", pattern: o.pattern ?? "1234567" }] });
  const marks = (s: string) => s.split(`fill="#ffd23f" rx`).length - 1;
  const positions = (s: string, label: string) => [...s.matchAll(new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]*text-anchor="middle">${label}</text>`, "g"))].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));

  it("目立たせる鍵盤がそろった同時押しだけに印を付け、そろう所がなければ全部に付ける", () => {
    expect(marks(svg({ highlight: [1, 4, 7] }))).toBe(3);
    expect(marks(svg({ highlight: [1, 2] }))).toBe(2);
    expect(marks(svg())).toBe(0);
  });

  it("目立たせる鍵盤だけでできた同時押しにも印を付ける", () => {
    const slide = makeChart([[[0, [1, 4]], [8, [2, 5]], [16, [4, 7]], [24, [1, 5]]]]);
    expect(marks(svg({ highlight: [1, 4, 7] }, slide))).toBe(4);
  });

  it("配置を変えると、正規の番号を付けたまま画面の位置が動く", () => {
    // 1 は画面の 1 番から 4 番へ（1 鍵 22px）
    expect(positions(svg({ pattern: "2361547" }), "1")[0]!.x - positions(svg(), "1")[0]!.x).toBe(66);
    // 2P は皿が右なので、鍵盤が皿の幅だけ左に寄る
    expect(positions(svg(), "1")[0]!.x - positions(svg({ side: "2P" }), "1")[0]!.x).toBe(32);
  });

  it("続く小節は上に積み、配置は同じ高さで横に並べる", () => {
    expect(positions(svg({ to: 2 }), "2")[0]!.y).toBeLessThan(positions(svg({ to: 2 }), "1")[1]!.y);
    const two = chartSvg(chart, { side: "1P", ranges: [{ label: "a", from: 1, to: 1, highlight: [] }], patterns: [{ label: "正規", pattern: "1234567" }, { label: "当たり", pattern: "2361547" }] });
    const [a, , b] = positions(two, "1");
    expect(b!.y).toBe(a!.y);
    expect(b!.x).toBeGreaterThan(a!.x + 100);
  });

  it("CN の帯は、範囲からはみ出す分を切る", () => {
    const at = (measure: number, pos: number) => ({ measure, pos, abs: 0, ms: 0 });
    const cn = makeChart([[[0, [4]]], [[64, [4]]]], [{ lane: 4, kind: "cn", hell: false, start: at(1, 0), end: at(2, 64), head: 1, tail: 2 }]);
    const heightOf = (s: string) => Number(/height="([\d.]+)"[^>]*class="hold"/.exec(s)![1]);
    expect(heightOf(svg({}, cn))).toBeCloseTo(128 * 2.3, 5);
    expect(heightOf(svg({ to: 2 }, cn))).toBeCloseTo(192 * 2.3, 5);
  });

  it("見出しの記号は、SVG を壊さないようにする", () => {
    expect(svg({ label: "<b>&" })).toContain("&#60;b&#62;&#38;");
  });

  it("PNG にできる", () => {
    const png = renderChartPng(chart, { side: "1P", ranges: [{ label: "a", from: 1, to: 2, highlight: [] }], patterns: [{ label: "正規", pattern: "1234567" }] });
    expect(png.subarray(1, 4).toString()).toBe("PNG");
  });
});
