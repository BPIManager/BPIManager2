import { describe, expect, it } from "vitest";
import { onsets } from "@/lib/videoAnalysis/lanes/band";
import { perNoteLanes } from "@/lib/videoAnalysis/lanes/perNote";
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
