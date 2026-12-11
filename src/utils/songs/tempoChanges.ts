import { msToPos, type Chart } from "@bpim/textage";

/** BPM の変わり目（小節と、小節の中の位置）と、変わったあとの BPM */
export function tempoChanges({ tempo, measureMs }: Pick<Chart, "tempo" | "measureMs">): { measure: number; pos: number; bpm: number }[] {
  // 小節の頭の時刻から戻した位置には計算の誤差が乗るので、丸める
  const starts = Object.entries(measureMs)
    .map(([m, ms]) => ({ measure: Number(m), at: Math.round(msToPos(tempo, ms) * 100) / 100 }))
    .sort((a, b) => a.measure - b.measure);
  const bpms = tempo.bpm.map(Math.round);
  return tempo.pos.flatMap((pos, i) => {
    const start = starts.findLast((s) => s.at <= pos + 0.01);
    if (i === 0 || bpms[i] === bpms[i - 1] || !start || start.measure < 1) return [];
    return [{ measure: start.measure, pos: Math.max(0, pos - start.at), bpm: bpms[i]! }];
  });
}
