import { describe, expect, it } from "vitest";
import { toEvents } from "@/lib/videoAnalysis/analysis/events";
import type { CountFrame, JudgeCounts } from "@/types/videoAnalysis/judge";

const at = (frame: number, c: Partial<JudgeCounts>): CountFrame => ({
  frame,
  ms: frame * 10,
  counts: { pg: 0, gr: 0, gd: 0, bd: 0, pr: 0, cb: 0, fast: 0, slow: 0, ...c },
});

describe("判定表の推移 → 増分", () => {
  it("見逃し POOR で PR だけ先に書き換わったフレームがあっても、空 POOR に数えない", () => {
    const e = toEvents([at(1, { pg: 1 }), at(2, { pg: 1, pr: 1 }), at(3, { pg: 1, pr: 1, cb: 1 })]);
    expect(e.emptyPoor).toEqual([]);
    expect(e.misses.map((m) => m.frame)).toEqual([3]);
  });

  it("BAD で BD だけ先に書き換わったフレームがあっても、見逃し POOR に数えない", () => {
    const e = toEvents([at(1, { bd: 1 }), at(2, { bd: 1, cb: 1 })]);
    expect(e.misses).toEqual([]);
    expect(e.hits.map((h) => h.judge)).toEqual(["bd"]);
  });

  it("空 POOR は PR だけが増えたフレームで数える", () => {
    const e = toEvents([at(1, { pg: 1 }), at(5, { pg: 1, pr: 1 }), at(9, { pg: 2, pr: 1 })]);
    expect(e.emptyPoor).toEqual([5]);
  });
});
