import { describe, expect, it } from "vitest";
import { trailPoints } from "@/lib/share/totalBpi";

const at = (values: number[]) => values.map((bpi, i) => ({ time: i * 10, bpi }));

describe("trailPoints", () => {
  it("左下から右上まで、日付と値に合わせて置く", () => {
    expect(trailPoints(at([10, 15, 20]), 0, 100)).toEqual([
      { x: 0, y: 334 },
      { x: 50, y: 243 },
      { x: 100, y: 152 },
    ]);
  });
  it("値が動いていなければ中ほどの平らな線、2点に満たなければ描かない", () => {
    expect(trailPoints(at([5, 5]), 0, 100).map((p) => p.y)).toEqual([243, 243]);
    expect(trailPoints(at([5]), 0, 100)).toEqual([]);
  });
});
