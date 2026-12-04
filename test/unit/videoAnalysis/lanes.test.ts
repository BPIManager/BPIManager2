import { describe, expect, it } from "vitest";
import { laneBits, onsets } from "@/lib/videoAnalysis/lanes/band";
import { perNoteLanes } from "@/lib/videoAnalysis/lanes/perNote";
import { bandsAt, PROFILES } from "@/lib/videoAnalysis/video/profiles";
import type { Note } from "@/types/videoAnalysis/chart";

const note = (index: number, lane: number, ms: number): Note => ({ index, measure: 1, pos: 0, lane, abs: 0, ms });

describe("帯にノーツが入った時刻", () => {
  it("見えた最初のフレームと、その前のフレームの真ん中", () => {
    // 鍵盤 3（ビット 3）が 2 フレーム目で見え始める
    const bits = Uint8Array.from([0, 0, 1 << 3, 1 << 3, 0]);
    expect(onsets(bits, [0, 16, 32, 48, 64])[3]).toEqual([24]);
  });
});

describe("ノーツごとの画面のレーン（S-RANDOM）", () => {
  const empty = () => Array.from({ length: 8 }, () => [] as number[]);

  it("上の帯で見つからなかったノーツは、下の帯で探す", () => {
    const a = empty();
    const b = empty();
    a[5] = [1000];
    b[2] = [1500];
    const notes = [note(1, 1, 1000), note(2, 4, 2000)];
    const lanes = perNoteLanes(notes, [
      { onsets: a, time: (n) => n.ms },
      { onsets: b, time: (n) => n.ms - 500 },
    ]);
    expect(lanes).toEqual([5, 2]);
  });

  it("どちらの帯でも見つからなければ null（枠を出さない）。皿は常に皿", () => {
    const lanes = perNoteLanes([note(1, 3, 1000), note(2, 0, 1000)], [{ onsets: empty(), time: (n) => n.ms }]);
    expect(lanes).toEqual([null, 0]);
  });
});

describe("ノーツの通過を見る 2 本の帯", () => {
  const p = PROFILES["1p-standard"];

  it("判定ラインが標準の高さなら、レーンカバーがあっても判定ラインから決めた位置（395px・260px 上）", () => {
    const { a, b } = bandsAt(p, 718, 220);
    expect(a.y).toBe(323);
    expect(b.y).toBe(458);
  });

  it("LIFT で上の帯がレーンカバーに隠れるなら、上の帯はカバーのすぐ下、下の帯は判定の文字にかからない所まで下げる", () => {
    // 実際の動画（判定ライン 380、SUD+ の下端 59）
    const { a, b } = bandsAt(p, 380, 59);
    expect(a.y).toBe(67);
    expect(b.y).toBe(135);
    expect(a.y + a.h).toBeLessThanOrEqual(b.y);
    expect(b.y + b.h).toBeLessThanOrEqual(380 - 190);
  });

  it("カバーが低すぎて 2 本が重なるときは、重ならない所に置く", () => {
    const { a, b } = bandsAt(p, 380, 120);
    expect(a.y + a.h).toBeLessThanOrEqual(b.y);
  });

  it("判定ラインがとても高くても、2 本は重ならず、どちらも判定ラインより上にある", () => {
    for (const judgeY of [100, 150, 250]) {
      const { a, b } = bandsAt(p, judgeY, 0);
      expect(a.y + a.h).toBeLessThanOrEqual(b.y);
      expect(b.y + 13).toBeLessThan(judgeY);
    }
  });
});

describe("帯の中のノーツ", () => {
  // 皿 1 本だけ（幅 20px）の帯。rows は上から順の行の明るさ
  const lanes = [[0, 19]] as unknown as Parameters<typeof laneBits>[1];
  const band = (rows: number[]) => ({ width: 20, height: rows.length, data: Uint8Array.from(rows.flatMap((v) => Array<number>(20).fill(v))) });
  const dark = (n: number) => Array<number>(n).fill(10);

  it("暗めのノーツ（明るさ 80 前後）でも、上端がくっきりしていればノーツとみなす", () => {
    expect(laneBits(band([...dark(10), 110, 80, 80, 80, 80, ...dark(10)]), lanes, 0)).toBe(1);
  });

  it("小節線（1〜2 行の明るい線）はノーツとみなさない", () => {
    expect(laneBits(band([...dark(10), 150, 150, ...dark(12)]), lanes, 0)).toBe(0);
  });

  it("鍵盤を押したときの光（なだらかに明るくなる）はノーツとみなさない", () => {
    expect(laneBits(band(Array.from({ length: 30 }, (_, i) => 10 + i * 4)), lanes, 0)).toBe(0);
  });

  it("上端を探す行を絞ると、それより下にあるノーツは見ない", () => {
    expect(laneBits(band([...dark(20), 150, 150, 150, 150, ...dark(4)]), lanes, 0, 12)).toBe(0);
  });
});