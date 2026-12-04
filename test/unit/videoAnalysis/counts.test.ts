import { describe, expect, it } from "vitest";
import { toCountFrames } from "@/lib/videoAnalysis/judge/counts";
import type { PanelReading } from "@/types/videoAnalysis/judge";

/** PGREAT だけが pg の読み取り */
const pg = (n: number): PanelReading => ({ pg: n, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0 });

describe("判定表の読み取りの並び", () => {
  it("長く続いた値の直後の、大きく跳ねた 2 フレームの読み違いは採らない", () => {
    // 100 が 300 フレーム続いた直後に 900 と 2 フレーム読み違え、その後は 101 → 102 と正しく増える
    const panels: PanelReading[] = [
      ...Array.from({ length: 100 }, () => pg(0)),
      ...Array.from({ length: 300 }, () => pg(100)),
      pg(900),
      pg(900),
      ...Array.from({ length: 3 }, () => pg(101)),
      ...Array.from({ length: 3 }, () => pg(102)),
    ];
    const ms = Float64Array.from(panels, (_, i) => i * 16);
    const out = toCountFrames(panels, ms).map((f) => f.counts.pg);
    expect(out).toEqual([100, 101, 102]);
  });

  it("1 フレームしか続かない読み違いは採らない", () => {
    const panels = [pg(5), pg(5), pg(6), pg(5), pg(5), pg(7), pg(7)];
    const ms = Float64Array.from(panels, (_, i) => i * 16);
    expect(toCountFrames(panels, ms).map((f) => f.counts.pg)).toEqual([5, 7]);
  });
});
