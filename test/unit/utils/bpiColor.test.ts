import { describe, expect, it } from "vitest";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";

const bg = (bpi: number) => getBpiColorStyle(bpi).bg.toLowerCase();

describe("getBpiColorStyle", () => {
  it("10 刻みの値は段の色そのまま", () => {
    expect([0, 30, 60, 90, 100].map(bg)).toEqual([
      "#63b3ed",
      "#4299e1",
      "#68d391",
      "#fc8181",
      "#ff00ff",
    ]);
  });

  it("段の間は前後の色を割合で混ぜる", () => {
    expect(bg(55)).toBe("#58c785");
    expect(bg(59.9)).toBe("#68d391");
  });

  it("範囲の外は端の色で、負の値は灰色", () => {
    expect(bg(120)).toBe("#ff00ff");
    expect(bg(-0.1)).toBe("#718096");
    expect(bg(Number.NaN)).toBe("#718096");
  });
});
