import { type Chord, chordText, measureText } from "./notation";

export interface Landmark {
  measure: number;
  notes: string;
  /** この小節で位置がわかる鍵盤と、その見え方 */
  reveals: { lane: number; look: string }[];
}

/** これより押す所の多い小節は、流れてくる間に読み切れない */
const READABLE = 8;
/** 押す所の多い小節でも、単押しがこの回数繰り返せば目に留まる */
const REPEATED = 4;

const keysOf = (c: Chord) => c.lanes.filter((l) => l !== 0);

/** その小節での、鍵盤の見え方。同時押しの中にしか出ないときは、いちばん小さい同時押しを示す */
function lookOf(chords: readonly Chord[], lane: number): { look: string; singles: number } | null {
  const at = chords.flatMap((c, i) => (c.lanes.includes(lane) ? [i] : []));
  if (at.length === 0) return null;
  const singles = at.filter((i) => keysOf(chords[i]!).length === 1);
  if (singles.length === 0) {
    const smallest = at.map((i) => keysOf(chords[i]!)).sort((a, b) => a.length - b.length)[0]!;
    return { look: `${chordText(smallest)} の同時押しの中`, singles: 0 };
  }
  const jack = singles.some((i) => singles.includes(i + 1));
  const first = singles[0]! + 1;
  return { look: `${first}番目に単押し${singles.length > 1 ? `、この小節に${singles.length}回` : ""}${jack ? "（連打あり）" : ""}`, singles: singles.length };
}

/**
 * 当たりを左右する鍵盤が、譜面の頭から見て最初に見分けられる小節。
 * 読みやすい小節の単押し → 単押し → 同時押し の順に、いちばん早い所を選ぶ
 */
export function findLandmarks(measures: ReadonlyMap<number, Chord[]>, lanes: readonly number[]): Landmark[] {
  const sorted = [...measures].sort((a, b) => a[0] - b[0]);
  const found = new Map<number, Landmark>();
  for (const lane of lanes) {
    const seen = sorted.flatMap(([measure, chords]) => {
      const look = lookOf(chords, lane);
      return look ? [{ measure, chords, ...look }] : [];
    });
    const hit = seen.find((s) => s.singles >= REPEATED || (s.singles > 0 && s.chords.length <= READABLE)) ?? seen.find((s) => s.singles > 0) ?? seen[0];
    if (!hit) continue;
    const mark = found.get(hit.measure) ?? { measure: hit.measure, notes: measureText(hit.chords), reveals: [] };
    mark.reveals.push({ lane, look: hit.look });
    found.set(hit.measure, mark);
  }
  return [...found.values()].sort((a, b) => a.measure - b.measure);
}
