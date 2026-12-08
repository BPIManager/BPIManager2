import { describe, expect, it } from "vitest";
import { buildTempo, posToMs } from "@bpim/textage";
import { dragSpeed, scaleSpeed, shiftFrames, spanIndexAt, type FrameTune } from "@/lib/videoAnalysis/export/tune";
import { NOTE_BOTTOM_AT_ONSET } from "@/lib/videoAnalysis/lanes/band";
import { findMapping } from "@/lib/videoAnalysis/lanes/mapping";
import { speedAt } from "@/lib/videoAnalysis/lanes/timeline";
import type { Note, Tempo } from "@/types/videoAnalysis/chart";

/** 決まった並びの乱数（テストの結果が毎回同じになるように） */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

const BANDS = { a: { x: 0, y: 251, w: 540, h: 50 }, b: { x: 0, y: 386, w: 540, h: 50 } };
const JUDGE_Y = 646;
const OFFSET = 1000;
/** 画面の鍵盤 1〜7 に来る譜面のレーン */
const PERM = [3, 2, 5, 4, 6, 7, 1];

const note = (notes: Note[], tempo: Tempo, p: number, lane: number): Note => ({
  index: notes.length + 1,
  measure: Math.floor(p / 128),
  pos: p % 128,
  lane,
  abs: p,
  ms: posToMs(tempo, p),
});

/**
 * 上下の帯にノーツが入った映像の時刻
 * @param speed 映像の時刻 → 流れる速さ（px / 譜面の位置 1）
 */
function bandOnsets(notes: Note[], tempo: Tempo, speed: (ms: number) => number, judgeLead: number, rnd: () => number) {
  const frame = 1000 / 60;
  const onsetsAt = (bandTop: number) => {
    const out: number[][] = Array.from({ length: 8 }, () => []);
    for (const n of notes) {
      if (rnd() < 0.08) continue; // 判定の文字などで読めなかったノーツ
      const dist = JUDGE_Y - (bandTop + NOTE_BOTTOM_AT_ONSET);
      // 帯に入る時刻の速さで決まるので、繰り返して求める
      let t = posToMs(tempo, n.abs - judgeLead) + OFFSET;
      for (let i = 0; i < 4; i++) t = posToMs(tempo, n.abs - judgeLead - dist / speed(t)) + OFFSET;
      const screen = n.lane === 0 ? 0 : PERM.indexOf(n.lane) + 1;
      // 見えた最初のフレームと、その前のフレームの真ん中
      out[screen]!.push((Math.ceil(t / frame) - 0.5) * frame);
    }
    return out.map((l) => l.sort((x, y) => x - y));
  };
  return { a: onsetsAt(BANDS.a.y), b: onsetsAt(BANDS.b.y) };
}

/**
 * 譜面と、帯にノーツが入った映像の時刻を作る。曲の途中で BPM（ソフラン）と流れる速さ（ギアチェン）が変わる
 * @param speed 映像の時刻 → 流れる速さ（px / 譜面の位置 1）
 */
function synth(speed: (ms: number) => number, judgeLead: number) {
  const rnd = random(7);
  const tempo = buildTempo(150, [[128 * 24, 220]]);
  const notes: Note[] = [];
  for (let p = 128 * 2; p < 128 * 64; p += 8) {
    if (rnd() < 0.45) continue;
    notes.push(note(notes, tempo, p, rnd() < 0.12 ? 0 : 1 + Math.floor(rnd() * 7)));
  }
  return { tempo, notes, ...bandOnsets(notes, tempo, speed, judgeLead, rnd) };
}

/** 16 分のほとんど（92%）にノーツがあり、4 割は 2 つ同時の譜面（AA の ANOTHER と同じくらい詰まっている）。BPM・流れる速さは一定 */
function synthDense(speed: number, judgeLead: number) {
  const rnd = random(7);
  const tempo = buildTempo(154, []);
  const notes: Note[] = [];
  for (let p = 128 * 2; p < 128 * 64; p += 8) {
    if (rnd() < 0.08) continue;
    const lanes = new Set<number>();
    const size = rnd() < 0.4 ? 2 : 1;
    while (lanes.size < size) lanes.add(rnd() < 0.08 ? 0 : 1 + Math.floor(rnd() * 7));
    for (const lane of lanes) notes.push(note(notes, tempo, p, lane));
  }
  return { tempo, notes, ...bandOnsets(notes, tempo, () => speed, judgeLead, rnd) };
}

describe("流れる速さ（HI-SPEED を曲の途中で変える）", () => {
  it("変えた所で区間を分け、区間ごとの速さとレーンの配置を求める", () => {
    const change = 40000;
    const { tempo, notes, a, b } = synth((ms) => (ms < change ? 11 : 8), 2);
    const m = findMapping(a, b, notes, tempo, OFFSET, BANDS, JUDGE_Y);
    expect(m.perm).toEqual(PERM);
    expect(m.match).toBeGreaterThan(0.85);
    expect(m.speeds).toHaveLength(2);
    expect(speedAt(m.speeds, 20000)).toBeCloseTo(11, 0);
    expect(speedAt(m.speeds, 60000)).toBeCloseTo(8, 0);
    expect(Math.abs(m.speeds[1]!.fromMs - change)).toBeLessThan(1500);
    expect(m.judgeLead).toBeCloseTo(2, 0);
  });

  it("変えなければ、区間はひとつ（BPM が変わっても、位置あたりの速さは同じ）", () => {
    const { tempo, notes, a, b } = synth(() => 9.5, -1);
    const m = findMapping(a, b, notes, tempo, OFFSET, BANDS, JUDGE_Y);
    expect(m.perm).toEqual(PERM);
    expect(m.speeds).toHaveLength(1);
    expect(m.speeds[0]!.pxPerPos).toBeCloseTo(9.5, 0);
  });
});

describe("16 分がほとんど埋まった譜面", () => {
  // 全レーンまとめての照合では、7・15 は速さを、9・17 は判定ラインに届く位置を 16 分 1 つ分取り違える
  it.each([7, 9, 15, 17])("流れる速さ %d でも、16 分ずれた所に合わせず、配置・速さ・判定ラインに届く位置を求める", (speed) => {
    const { tempo, notes, a, b } = synthDense(speed, 1);
    const m = findMapping(a, b, notes, tempo, OFFSET, BANDS, JUDGE_Y);
    expect(m.perm).toEqual(PERM);
    expect(m.match).toBeGreaterThan(0.85);
    expect(m.speeds).toHaveLength(1);
    expect(m.speeds[0]!.pxPerPos).toBeCloseTo(speed, 0);
    expect(m.judgeLead).toBeCloseTo(1, 0);
  });
});

describe("枠の位置を手で合わせる", () => {
  const base: FrameTune = {
    judgeLead: 1,
    speeds: [
      { fromMs: 0, pxPerPos: 10 },
      { fromMs: 5000, pxPerPos: 8 },
    ],
  };

  it("ドラッグした時刻の区間だけ、枠が判定ラインからドラッグした分だけ離れるように速さを変える", () => {
    // 判定ラインの 200px 上の枠を 300px 上へ → 1.5 倍
    const t = dragSpeed(base, 6000, 700, 500, 400);
    expect(t.speeds[0]!.pxPerPos).toBe(10);
    expect(t.speeds[1]!.pxPerPos).toBeCloseTo(12);
    expect(t.judgeLead).toBe(1);
  });

  it("判定ラインのすぐ近くをつかんだときは、速さを変えない", () => {
    expect(dragSpeed(base, 6000, 700, 690, 400)).toBe(base);
  });

  it("枠を上下に動かすときは、その時刻の速さで位置の差に直す", () => {
    expect(shiftFrames(base, 1000, 5).judgeLead).toBeCloseTo(1.5);
    expect(shiftFrames(base, 6000, -4).judgeLead).toBeCloseTo(0.5);
  });

  it("区間の添字と、速さの倍率", () => {
    expect(spanIndexAt(base.speeds, 4999)).toBe(0);
    expect(spanIndexAt(base.speeds, 5000)).toBe(1);
    expect(scaleSpeed(base, 0, 2).speeds[0]!.pxPerPos).toBe(20);
  });
});
