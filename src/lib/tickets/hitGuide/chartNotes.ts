import type { Chart } from "@bpim/textage";
import { msToPos } from "@bpim/textage";
import { parsePattern, screenLane } from "@bpim/lane-ticket";
import { chordsByMeasure, chordText } from "./notation";

/**
 * 小節範囲のノーツを、1 小節 1 行の短い文字列で返す
 * @param pattern 画面での並び（"2641753"）。渡すと、鍵盤番号を画面上の位置に直す
 */
export function chartNotesText(chart: Chart, from: number, to: number, pattern?: string) {
  const layout = pattern === undefined ? null : parsePattern(pattern);
  const place = (lane: number) => (lane === 0 || !layout ? lane : screenLane(layout, lane));
  const chords = chordsByMeasure(chart);
  const bpmAt = (ms: number) => {
    const pos = msToPos(chart.tempo, ms) + 1e-6;
    return chart.tempo.bpm[Math.max(0, chart.tempo.pos.findLastIndex((p) => p <= pos))]!;
  };
  const measures = Object.keys(chart.measureLens)
    .map(Number)
    .filter((m) => m >= from && m <= to)
    .sort((a, b) => a - b);
  return measures.map((measure) => {
    const list = chords.get(measure) ?? [];
    return {
      measure,
      length: chart.measureLens[measure]!,
      bpm: [...new Set(list.map((c) => Math.round(bpmAt(c.ms))))],
      notes: list.map((c) => `${c.pos}:${chordText(c.lanes.map(place).sort((a, b) => a - b))}`).join(" "),
      holds: chart.holds
        .filter((h) => h.start.measure <= measure && h.end.measure >= measure)
        .map((h) => `${chordText([place(h.lane)])} ${h.kind.toUpperCase()} ${h.start.measure}小節目${h.start.pos}〜${h.end.measure}小節目${h.end.pos}`),
    };
  });
}
