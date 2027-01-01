import type { Chart } from "@bpim/textage";
import { extractPresses, type RuleId, scoreTable } from "@bpim/lane-ticket";
import { percent, round1 } from "@/lib/tickets/rounding";
import type { PlaySideKey } from "@/types/songs/playOptions";
import { buildLadder, type ConditionResult, describeCondition, lanesIn, rankSingleConditions } from "./conditions";
import { CANDIDATES, chartFigures, findFigures, rangesText } from "./figures";
import { guideMarks } from "./guideMarks";
import { findLandmarks } from "./landmarks";
import { badOuterPairs, decisiveMeasures, gainByRule, measureTables } from "./measures";
import { chordsByMeasure, measureText } from "./notation";
import { findOneHandChords } from "./oneHandChords";
import { keyFigure, rRandomGuide } from "./rRandom";
import { describeShape, gainsFromPatterns, gainsOf, hitFlags, patternOf1P, SHAPES } from "./shapes";

const RULE_LABELS: Record<RuleId, string> = {
  handStreak: "速い所で同じ手が続くのが減る",
  sameHandChord: "同時押しが片手にまとまる",
  scratchHand: "皿の前後で皿側の手の鍵盤が減る",
  bssHand: "BSS中に皿側の手の鍵盤が減る",
  chargeHand: "CNを押さえている手の鍵盤が減る",
  trill67: "外側2鍵の交互が減る",
};

const DECISIVE_MEASURES = 6;
const FIGURES = 5;
const ONE_HAND_CHORDS = 4;
/** 標準偏差がこれより小さい譜面は、配置をほとんど選ばない（☆12 の中央値は約 7） */
const FLAT_SD = 3;

export interface HitGuideOptions {
  side: PlaySideKey;
  /** 返す当たりの型の数 */
  limit: number;
  /** この範囲の小節を重く数える */
  focus?: { from: number; to: number };
}

/** 譜面から、当たり配置の型・見分け方・その根拠になる小節を作る */
export function buildHitGuide(chart: Chart, options: HitGuideOptions) {
  const presses = extractPresses(chart);
  const { focus: range } = options;
  const focus = range && { notes: chart.notes.filter((n) => n.measure >= range.from && n.measure <= range.to).map((n) => n.index) };
  const base = scoreTable(presses, { focus });
  const gains = gainsOf(base);
  const summary = summarize(gains, options);
  // 小節ごとの内訳は、範囲を重視したときも元の重みで出す
  const plain = focus ? scoreTable(presses) : base;
  const tables = measureTables(chart, presses, plain);
  const measures = chordsByMeasure(chart);
  const { hits, lanes, ...rest } = summary;
  const oneHandChords = findOneHandChords(measures, gains, hits, options.side, ONE_HAND_CHORDS);
  const landmarks = findLandmarks(measures, lanes);
  const decisive = decisiveMeasures(tables, hits, (m) => measureText(measures.get(m) ?? [], Infinity), DECISIVE_MEASURES);
  return {
    figures: chartFigures(chart, options.side, FIGURES, gains),
    ...rest,
    reasons: gainByRule(presses, hits, focus)
      .filter((r) => r.gain >= 0.5)
      .map((r) => ({ reason: RULE_LABELS[r.rule], exGain: round1(r.gain) })),
    rRandom: rRandomGuide(measures, gains, keyFigure(findFigures(chart, CANDIDATES), decisive, gains), options.side),
    oneHandChords: oneHandChords.map(({ lanes: _lanes, ...c }) => c),
    landmarks,
    decisiveMeasures: decisive.map((m) => ({
      measures: rangesText(m.measures),
      exGain: round1(m.gain),
      notes: measureText(measures.get(m.measures[0]!) ?? []),
      pairs: m.pairs.map((p) => ({ condition: describeCondition({ kind: "pair", lanes: p.lanes, sameHand: p.sameHand }, options.side), exGain: round1(p.gain) })),
    })),
    marks: guideMarks({ chords: oneHandChords, landmarks, decisive }),
    avoidOuterKeys: badOuterPairs(plain, tables, 3).map((p) => ({ keys: p.lanes, exLoss: round1(p.loss), measure: p.measure })),
  };
}

/** 譜面が読めないとき、保存してある並びの点だけから作る。小節の根拠は付かない。並びがそろっていなければ null */
export function buildHitGuideFromScores(scores: ReadonlyMap<string, number>, options: HitGuideOptions) {
  const gains = gainsFromPatterns(scores);
  if (!gains) return null;
  const { hits: _hits, lanes: _lanes, ...rest } = summarize(gains, options);
  return rest;
}

function summarize(gains: number[], { side, limit }: HitGuideOptions) {
  const { hits, topRatios } = hitFlags(gains);
  const sd = Math.sqrt(gains.reduce((s, g) => s + g ** 2, 0) / gains.length);
  const best = gains.map((_, i) => i).sort((a, b) => gains[b]! - gains[a]! || a - b);
  const singles = rankSingleConditions(gains, hits);
  const ladder = buildLadder(gains, hits);
  const baseHitRate = hits.filter(Boolean).length / hits.length;
  const clues = singles.filter((c) => c.hitRate > baseHitRate + 0.02 && c.gain > 0);
  const top = [...clues.filter((c) => c.conditions[0]!.kind === "key").slice(0, 4), ...clues.filter((c) => c.conditions[0]!.kind === "pair").slice(0, 6)];
  const describe = (c: ConditionResult) => ({
    conditions: c.conditions.map((x) => describeCondition(x, side)),
    chancePercent: percent(c.chance),
    hitPercent: percent(c.hitRate),
    averageExGain: round1(c.gain),
  });
  const strictest = ladder.at(-1)?.conditions ?? [];
  return {
    hits,
    /** いちばん良い型の、1P で見た並び */
    bestPattern: patternOf1P(SHAPES[best[0]!]!),
    /** 位置を調べる鍵盤。当たりの条件に出てくるものを先にする */
    lanes: [...new Set([...[...strictest, ...top.flatMap((c) => c.conditions)].flatMap(lanesIn), 1, 2, 3, 4, 5, 6, 7])],
    spread: { sd: round1(sd), flat: sd < FLAT_SD, bestExGain: round1(gains[best[0]!]!), worstExGain: round1(gains[best.at(-1)!]!) },
    baseHitPercent: percent(baseHitRate),
    hitShapes: best.slice(0, limit).map((i) => ({ ...describeShape(SHAPES[i]!, side), exGain: round1(gains[i]!), topPercent: percent(topRatios[i]!) })),
    worstShape: { ...describeShape(SHAPES[best.at(-1)!]!, side), exGain: round1(gains[best.at(-1)!]!) },
    clues: top.map(describe),
    ladder: ladder.map(describe),
  };
}
