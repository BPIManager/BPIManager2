import { percent, round1 } from "@/lib/tickets/rounding";
import type { PlaySideKey } from "@/types/songs/playOptions";
import { type Chord, chordText, measureText } from "./notation";
import { average, type Shape, SHAPES } from "./shapes";

/** 判別は早いほど役に立つので、譜面の頭からこの割合の小節までに出る同時押しだけを使う */
const EARLY = 0.25;
/** 4 つ以上の同時押しが片手にまとまるのは RANDOM で 3% しかなく、待つ目安にならない */
const MAX_KEYS = 3;

interface Seen {
  lanes: number[];
  measure: number;
  /** 小節の中で何番目に押すか（1 始まり） */
  order: number;
  /** 皿と同時なら、譜面の頭から数えて何枚目の皿か */
  scratch: number | null;
}

/** 鍵盤の組ごとに、その組ちょうどの同時押しが最初に出る所 */
function firstChords(measures: ReadonlyMap<number, Chord[]>): Seen[] {
  const sorted = [...measures].sort((a, b) => a[0] - b[0]);
  const last = Math.max(0, ...measures.keys()) * EARLY;
  const seen = new Map<string, Seen>();
  let scratches = 0;
  for (const [measure, chords] of sorted) {
    if (measure > last) break;
    chords.forEach((c, i) => {
      const onScratch = c.lanes.includes(0);
      if (onScratch) scratches++;
      const lanes = c.lanes.filter((l) => l !== 0);
      const key = lanes.join("");
      if (lanes.length >= 2 && lanes.length <= MAX_KEYS && !seen.has(key)) seen.set(key, { lanes, measure, order: i + 1, scratch: onScratch ? scratches : null });
    });
  }
  return [...seen.values()];
}

/** 序盤の同時押しのうち、片手にまとまって降ってくれば当たりの見込みが大きく上がるもの。見込みの上がり方が大きい順 */
export function findOneHandChords(measures: ReadonlyMap<number, Chord[]>, gains: readonly number[], hits: readonly boolean[], side: PlaySideKey, limit: number) {
  const base = average(hits.map(Number));
  const evaluate = (test: (s: Shape) => boolean) => {
    const at = SHAPES.flatMap((s, i) => (test(s) ? [i] : []));
    return { chance: at.length / SHAPES.length, hitRate: average(at.map((i) => Number(hits[i]))), gain: average(at.map((i) => gains[i]!)) };
  };
  const output = (r: ReturnType<typeof evaluate>) => ({ chancePercent: percent(r.chance), hitPercent: percent(r.hitRate), averageExGain: round1(r.gain) });
  return firstChords(measures)
    .map((seen) => {
      const onScratchHand = evaluate((s) => seen.lanes.every((l) => s.scratchHand.includes(l)));
      const onOtherHand = evaluate((s) => !seen.lanes.some((l) => s.scratchHand.includes(l)));
      const either = evaluate((s) => [0, seen.lanes.length].includes(seen.lanes.filter((l) => s.scratchHand.includes(l)).length));
      return { seen, either, left: side === "1P" ? onScratchHand : onOtherHand, right: side === "1P" ? onOtherHand : onScratchHand };
    })
    .filter((c) => c.either.hitRate > base + 0.05 && c.either.gain > 0)
    .sort((a, b) => (b.either.hitRate - base) * Math.sqrt(b.either.chance) - (a.either.hitRate - base) * Math.sqrt(a.either.chance))
    .slice(0, limit)
    .map(({ seen, either, left, right }) => ({
      lanes: seen.lanes,
      chord: chordText(seen.lanes),
      measure: seen.measure,
      look: `${seen.measure}小節目の${seen.order}番目${seen.scratch === null ? "" : `（譜面の頭から${seen.scratch}枚目の皿と同時）`}`,
      notes: measureText(measures.get(seen.measure)!),
      onOneHand: output(either),
      onLeftHand: output(left),
      onRightHand: output(right),
    }));
}
