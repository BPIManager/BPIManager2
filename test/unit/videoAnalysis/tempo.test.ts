import { describe, expect, it } from "vitest";
import { buildTempo, msToPos, posToMs } from "@/lib/videoAnalysis/chart/tempo";
import { findJudgeLine } from "@/lib/videoAnalysis/layout/judgeLine";

describe("譜面の位置 ↔ 時刻", () => {
  // 120 BPM で 4 拍（128）進んだところから 240 BPM
  const tempo = buildTempo(120, [[128, 240]]);

  it("BPM の変わり目の前後で、区間ごとの BPM で進む", () => {
    expect(posToMs(tempo, 128)).toBe(2000);
    expect(posToMs(tempo, 160)).toBe(2250);
    expect(posToMs(tempo, -32)).toBe(-500);
  });

  it("時刻 → 位置は、位置 → 時刻の逆", () => {
    for (const p of [-10, 0, 64, 128, 200]) expect(msToPos(tempo, posToMs(tempo, p))).toBeCloseTo(p, 6);
  });
});

describe("判定ライン（LIFT で高さが変わる）", () => {
  /** 幅 w・高さ h の黒い画像の y 行目を、幅の fill だけ赤くする */
  const frame = (w: number, h: number, y: number, fill: number) => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let x = 0; x < Math.round(w * fill); x++) data.set([220, 30, 30, 255], (y * w + x) * 4);
    return { width: w, height: h, data, colorSpace: "srgb" } as ImageData;
  };

  it("赤い横線の高さを、探す範囲の上端（100）から足して返す。数フレームの中央値を使う", () => {
    expect(findJudgeLine([frame(400, 620, 380, 0.9), frame(400, 620, 381, 0.5), frame(400, 620, 379, 0.3)])).toBe(480);
  });

  it("赤い画素が少ない（エフェクトなど）フレームは使わず、どれにも無ければ null", () => {
    expect(findJudgeLine([frame(400, 620, 380, 0.1)])).toBeNull();
  });
});
