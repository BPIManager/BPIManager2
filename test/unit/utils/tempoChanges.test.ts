import { describe, expect, it } from "vitest";
import { buildTempo, posToMs } from "@bpim/textage";
import { tempoChanges } from "@/utils/songs/tempoChanges";

const chart = (events: [number, number][]) => {
  const tempo = buildTempo(150, events);
  return { tempo, measureMs: Object.fromEntries([1, 2, 3].map((m) => [m, posToMs(tempo, (m - 1) * 128)])) };
};

describe("tempoChanges", () => {
  it("小節と小節内の位置に、変わったあとの BPM を付ける", () => {
    expect(tempoChanges(chart([[128, 75], [160, 200]]))).toEqual([
      { measure: 2, pos: 0, bpm: 75 },
      { measure: 2, pos: 32, bpm: 200 },
    ]);
  });
  it("BPM が変わらない譜面や、同じ BPM への変化では何も出さない", () => {
    expect(tempoChanges(chart([]))).toEqual([]);
    expect(tempoChanges(chart([[128, 150]]))).toEqual([]);
  });
});
