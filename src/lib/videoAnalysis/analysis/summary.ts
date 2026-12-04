import type { Analysis } from "@/types/videoAnalysis/analysis";
import type { Chart, Note } from "@/types/videoAnalysis/chart";
import type { Highlight, PatternKey, Tally, TallyTable } from "@/types/videoAnalysis/summary";

const empty = (): Tally => ({ notes: 0, gr: 0, gd: 0, bd: 0, poor: 0, fast: 0, slow: 0 });

function add(t: Tally, a: Analysis, note: Note) {
  const j = a.judged.get(note.index);
  t.notes++;
  if (!j) return;
  if (j.judge !== "pg") t[j.judge]++;
  if (j.timing === "fast") t.fast++;
  if (j.timing === "slow") t.slow++;
}

/** 同じ位置にあるノーツの組み合わせで分ける: 皿を含む同時押し・鍵盤の同時押し・単発の鍵盤・単発の皿 */
function patternOf(group: Note[]): PatternKey {
  const scratch = group.some((n) => n.lane === 0);
  if (group.length === 1) return scratch ? "scratchSingle" : "keySingle";
  return scratch ? "scratchChord" : "keyChord";
}

/**
 * レーン別（プレー時の配置・譜面の元の配置）とパターン別の集計
 * @param screenLane ノーツ → 画面のレーン
 */
export function summarize(chart: Chart, a: Analysis, screenLane: (note: Note) => number | null): TallyTable {
  const played = Array.from({ length: 8 }, empty);
  const original = Array.from({ length: 8 }, empty);
  const pattern: Record<PatternKey, Tally> = { scratchChord: empty(), keyChord: empty(), keySingle: empty(), scratchSingle: empty() };
  const byPos = Map.groupBy(chart.notes, (n) => `${n.measure}:${n.pos}`);
  for (const group of byPos.values()) {
    const p = patternOf(group);
    for (const n of group) {
      // 流れてきたレーンが分からないノーツは、プレー時の配置の集計に入れない
      const l = screenLane(n);
      if (l !== null) add(played[l]!, a, n);
      add(original[n.lane]!, a, n);
      add(pattern[p], a, n);
    }
  }
  return { played, original, pattern };
}

/** 落とした率（GOOD 以下 / ノーツ数） */
export const lossRate = (t: Tally): number => (t.notes ? (t.gd + t.bd + t.poor) / t.notes : 0);

/** 偏りの目立つもの（ミスの多いレーン・FAST/SLOW の偏り・崩れやすいパターン） */
export function highlights(table: TallyTable): Highlight[] {
  const out: Highlight[] = [];
  const lanes = table.played.map((t, l) => ({ l, t })).filter((x) => x.t.notes >= 20);
  const worst = [...lanes].sort((x, y) => lossRate(y.t) - lossRate(x.t))[0];
  if (worst && worst.t.gd + worst.t.bd + worst.t.poor > 0) out.push({ kind: "worstLane", lane: worst.l, lost: worst.t.gd + worst.t.bd + worst.t.poor, notes: worst.t.notes });
  for (const { l, t } of lanes) {
    const n = t.fast + t.slow;
    if (n >= 10 && Math.max(t.fast, t.slow) / n >= 0.7) out.push({ kind: "timingBias", lane: l, side: t.fast > t.slow ? "fast" : "slow", fast: t.fast, slow: t.slow });
  }
  const pats: PatternKey[] = ["scratchChord", "keyChord", "keySingle", "scratchSingle"];
  const ranked = pats.filter((k) => table.pattern[k].notes >= 20).sort((a, b) => lossRate(table.pattern[b]) - lossRate(table.pattern[a]));
  if (ranked.length >= 2) out.push({ kind: "pattern", pattern: ranked[0]!, rate: lossRate(table.pattern[ranked[0]!]) });
  return out;
}
