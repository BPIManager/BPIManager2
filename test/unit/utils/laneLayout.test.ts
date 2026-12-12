import { describe, expect, it } from "vitest";
import { isTicket, patternOf, screenLanes, ticketOf } from "@/utils/songs/laneLayout";

describe("ticketOf / patternOf", () => {
  it("1P はそのまま、2P は左右逆の配置番号になる", () => {
    expect(ticketOf("2641753", "1P")).toBe("2641753");
    expect(ticketOf("2641753", "2P")).toBe("3571462");
  });

  it("patternOf は ticketOf を元に戻す", () => {
    for (const side of ["1P", "2P"] as const) {
      expect(patternOf(ticketOf("2641753", side), side)).toBe("2641753");
    }
  });
});

describe("screenLanes", () => {
  it("正規は譜面のレーンと画面の位置が同じ", () => {
    expect(screenLanes("1234567")).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it("i 桁目のレーンが画面の i 番目に来る。皿は動かない", () => {
    const lanes = screenLanes("2641753");
    expect(lanes[0]).toBe(0);
    expect(lanes[2]).toBe(1);
    expect(lanes[6]).toBe(2);
    expect(lanes[3]).toBe(7);
  });
});

describe("isTicket", () => {
  it("1〜7 を 1 回ずつ使う 7 桁だけを受け付ける", () => {
    expect(isTicket("2641753")).toBe(true);
    expect(isTicket("264175")).toBe(false);
    expect(isTicket("2641752")).toBe(false);
    expect(isTicket("2641758")).toBe(false);
  });
});
