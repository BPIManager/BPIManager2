import type { Chart } from "@bpim/textage";
import { LANE_PAIRS, type Press, RULE_IDS, type RuleId, type ScoreTable, scoreTable } from "@bpim/lane-ticket";
import { LANE_COMBOS, matches } from "./conditions";
import { average, gainsOf, SHAPES } from "./shapes";

/** 1 小節だけの点の表 */
export interface MeasureTable {
  measure: number;
  table: ScoreTable;
}

const minus = (a: ScoreTable, b: ScoreTable): ScoreTable => ({
  left: a.left.map((x, i) => x - b.left[i]!),
  outer: a.outer.map((x, i) => x - b.outer[i]!),
});

/** 点を小節ごとに分ける。押しの倍率を 2 にした点と元の点の差が、その小節の分になる（合計は元の点と同じ） */
export function measureTables(chart: Pick<Chart, "notes">, presses: readonly Press[], base: ScoreTable): MeasureTable[] {
  const measureOf = new Map(chart.notes.map((n) => [n.index, n.measure]));
  const notes = new Map<number, number[]>();
  for (const index of presses.flatMap((p) => p.notes)) {
    const m = measureOf.get(index)!;
    notes.set(m, [...(notes.get(m) ?? []), index]);
  }
  return [...notes].map(([measure, indexes]) => ({ measure, table: minus(scoreTable(presses, { focus: { notes: indexes, weight: 2 } }), base) }));
}

const averageOfHits = (gains: readonly number[], hits: readonly boolean[]) => average(gains.filter((_, i) => hits[i]));

/**
 * 当たりと平均的な RANDOM の差が大きい小節と、そこで効く 2 鍵の組（pairs の gain は、その形のときと逆のときの点の差）。
 * ノーツの並びが同じ小節は 1 つにまとめて足す
 * @param notesOf 小節のノーツの並び。まとめる基準にするので、省略せずに渡す
 */
export function decisiveMeasures(tables: readonly MeasureTable[], hits: readonly boolean[], notesOf: (measure: number) => string, limit: number) {
  const groups = new Map<string, { measures: number[]; gains: number[] }>();
  for (const { measure, table } of tables) {
    const key = notesOf(measure);
    const gains = gainsOf(table);
    const group = groups.get(key);
    groups.set(key, { measures: [...(group?.measures ?? []), measure], gains: gains.map((g, i) => g + (group?.gains[i] ?? 0)) });
  }
  return [...groups]
    .map(([, { measures, gains }]) => {
      const pairs = LANE_COMBOS.map((lanes) => {
        const averageWhen = (sameHand: boolean) => average(gains.filter((_, i) => matches(SHAPES[i]!, { kind: "pair", lanes, sameHand })));
        const diff = averageWhen(true) - averageWhen(false);
        return { lanes, sameHand: diff > 0, gain: Math.abs(diff) };
      });
      return { measures, gain: averageOfHits(gains, hits), pairs: pairs.sort((a, b) => b.gain - a.gain).slice(0, 2).filter((p) => p.gain > 0.05) };
    })
    .filter((m) => m.gain > 0.05)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, limit);
}

/** 当たりが平均的な RANDOM より良い理由を、採点の項目ごとに分けたもの */
export function gainByRule(presses: readonly Press[], hits: readonly boolean[], focus?: { notes: number[] }): { rule: RuleId; gain: number }[] {
  return RULE_IDS.map((rule) => {
    const weights = Object.fromEntries(RULE_IDS.filter((r) => r !== rule).map((r) => [r, 0]));
    return { rule, gain: averageOfHits(gainsOf(scoreTable(presses, { weights, focus })), hits) };
  }).sort((a, b) => b.gain - a.gain);
}

/** 外側 2 鍵（1P は 6・7 番、2P は 1・2 番）に来ると損の大きい組と、それがいちばん出る小節 */
export function badOuterPairs(base: ScoreTable, tables: readonly MeasureTable[], limit: number) {
  return LANE_PAIRS.map((mask, i) => {
    const worst = tables.reduce<MeasureTable | null>((w, t) => (t.table.outer[i]! < (w?.table.outer[i] ?? 0) ? t : w), null);
    return { lanes: [1, 2, 3, 4, 5, 6, 7].filter((l) => (mask >> (l - 1)) & 1), loss: -base.outer[i]!, measure: worst?.measure ?? null };
  })
    .filter((p) => p.loss > 0.5)
    .sort((a, b) => b.loss - a.loss)
    .slice(0, limit);
}
