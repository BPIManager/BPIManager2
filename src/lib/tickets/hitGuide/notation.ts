import type { Chart } from "@bpim/textage";
import { pressedNotes } from "@/utils/songs/pressedNotes";

type ChartNotes = Pick<Chart, "notes" | "holds">;

/** 同じ位置のノーツをまとめたもの */
export interface Chord {
  pos: number;
  ms: number;
  /** 0 = 皿、1〜7 = 鍵盤。昇順 */
  lanes: number[];
}

/** 小節番号 → その小節で押す位置（時刻順） */
export function chordsByMeasure(chart: ChartNotes): Map<number, Chord[]> {
  const out = new Map<number, Chord[]>();
  for (const n of pressedNotes(chart).sort((a, b) => a.abs - b.abs || a.lane - b.lane)) {
    const chords = out.get(n.measure) ?? [];
    const last = chords.at(-1);
    if (last?.pos === n.pos) last.lanes.push(n.lane);
    else chords.push({ pos: n.pos, ms: n.ms, lanes: [n.lane] });
    out.set(n.measure, chords);
  }
  return out;
}

const laneName = (lane: number) => (lane === 0 ? "皿" : String(lane));
export const chordText = (lanes: readonly number[]) => lanes.map(laneName).join("+");

/** "7→5→3→5"。同時押しは "1+3"。長い小節は max 個で切る */
export function measureText(chords: readonly Chord[], max = 16): string {
  const text = chords.slice(0, max).map((c) => chordText(c.lanes)).join("→");
  return chords.length > max ? `${text}…（ほか${chords.length - max}か所）` : text;
}
