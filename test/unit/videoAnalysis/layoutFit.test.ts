import { describe, expect, it } from "vitest";
import { chooseProfile, findJudgeLabel } from "@/lib/videoAnalysis/layout/fit";
import type { OcrBox } from "@/types/videoAnalysis/layout";

/** 文字の中心と幅から、OCR の枠を作る */
const box = (text: string, x: number, y: number, w = 80, h = 18): OcrBox => ({ text, x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 });

describe("プレーする場所の配置", () => {
  it("1P 側で SUB-LENGTH の欄が無い画面は、文字の位置から 1p-standard と分かり、縮尺は動画の幅どおり", () => {
    // 実際の動画（1080p）で読んだ位置。1p-stream の目印にも 3 つ当たるが、縮尺が 0.9 になって外れが大きい
    const boxes = [box("GROOVE GAUGE", 111, 885, 126), box("HI-SPEED", 418, 947), box("SCORE", 241, 947, 60), box("JUDGE", 1061, 939)];
    const fit = chooseProfile(boxes, 1920);
    expect(fit?.profile).toBe("1p-standard");
    expect(fit?.transform.s).toBeCloseTo(1, 1);
  });

  it("SUB-LENGTH・NOTES TIME の欄がある画面は 1p-stream", () => {
    const boxes = [box("SUB-LENGTH", 226, 187), box("NOTES TIME", 357, 187.5), box("GROOVE GAUGE", 101, 884, 126), box("HI-SPEED", 434.5, 952.5), box("SCORE", 217.5, 951.5, 60)];
    expect(chooseProfile(boxes, 1920)?.profile).toBe("1p-stream");
  });

  it("2P 側は 2p-standard", () => {
    const boxes = [box("GROOVE GAUGE", 1809, 885, 126), box("HI-SPEED", 1503, 947.5), box("SCORE", 1679, 947, 60)];
    expect(chooseProfile(boxes, 1920)?.profile).toBe("2p-standard");
  });
});

describe("判定表の「JUDGE」の文字", () => {
  const t = { s: 1, dx: 0, dy: 0 };

  it("「JUDGE」だけの枠なら、その中心", () => {
    expect(findJudgeLabel([box("JUDGE", 1061, 939)], t)).toEqual({ x: 1061, y: 939 });
  });

  it("右の AUTO ADJUST とひとまとまりに読まれても、先頭 5 文字ぶんの中心を見積もる", () => {
    // 実際の動画（1P・標準の配置）で読んだ枠。「JUDGE」の文字は x = 607〜677 あたり
    const merged: OcrBox = { text: "JUDGE AUTUST", x0: 594, y0: 923, x1: 793, y1: 959 };
    const j = findJudgeLabel([merged], t);
    expect(j!.x).toBeGreaterThan(632);
    expect(j!.x).toBeLessThan(652);
    expect(j!.y).toBe(941);
  });

  it("JUDGE で始まらない枠は使わない", () => {
    expect(findJudgeLabel([box("JUDGEMENT", 600, 900)].map((b) => ({ ...b, text: "AUTO ADJUST" })), t)).toBeNull();
  });
});