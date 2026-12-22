import { describe, expect, it } from "vitest";
import type { Note } from "@bpim/textage";
import { extractPresses, RULE_IDS, rankPatterns } from "@bpim/lane-ticket";
import { optionBreakdowns } from "@/lib/tickets/optionBreakdowns";
import { OPTION_PATTERNS } from "@/lib/tickets/playOptions";

const note = (i: number, lane: number, index: number): Note => ({ index, measure: 0, pos: i * 90, lane, abs: i * 90, ms: i * 90 });
/** 90 ms おきの 1・2・3 番の連打に、8 回に 1 回 1・4 番の同時押しと皿を交ぜた譜面 */
const notes = Array.from({ length: 160 }, (_, i) => (i % 8 === 7 ? [0, 1, 4] : [(i % 3) + 1]).map((lane) => [i, lane] as const)).flat().map(([i, lane], n) => note(i, lane, n + 1));
const presses = extractPresses({ notes, holds: [] } as unknown as Parameters<typeof extractPresses>[0]);

describe("optionBreakdowns", () => {
  it("オプションの評価に使う並びすべての内訳を返す", () => {
    expect(optionBreakdowns(7, presses).map((r) => [r.songId, r.pattern])).toEqual(OPTION_PATTERNS.map((p) => [7, p]));
  });

  it("内訳を足すと、RANDOM の平均的な並びとの点の差になる", () => {
    const { mean, patterns } = rankPatterns(presses);
    const scores = new Map(patterns.map((p) => [p.pattern, p.score]));
    const rows = optionBreakdowns(7, presses);
    expect(rows.some((r) => r.handStreak !== 0 && r.scratchHand !== 0)).toBe(true);
    for (const row of rows) {
      const total = RULE_IDS.reduce((sum, rule) => sum + row[rule], 0);
      expect(total).toBeCloseTo(scores.get(row.pattern)! - mean, 6);
    }
  });
});
