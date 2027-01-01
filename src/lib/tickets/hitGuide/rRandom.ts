import { R_RANDOM_PATTERNS } from "@/lib/tickets/playOptions";
import { percent, round1 } from "@/lib/tickets/rounding";
import { patternForLookup } from "@/lib/tickets/songPatterns";
import type { PlaySideKey } from "@/types/songs/playOptions";
import { type Figure, rangesText, separates } from "./figures";
import { type Chord, chordText } from "./notation";
import { average, hitFlags, SHAPES } from "./shapes";

/** 当たり = 上位 10% かつ難所が交互押しになる。妥協 = それ以外の上位 20%。見送り = 残り */
export type RRandomTier = "当たり" | "妥協" | "見送り";

/** 上位この割合までは、当たりでなくても妥協できる並びとする */
const COMPROMISE_RATIO = 0.2;

/** 譜面の頭から数えた、鍵盤を押す所 */
interface Spot {
  measure: number;
  /** 小節の中で何番目に押すか（1 始まり） */
  order: number;
  lanes: number[];
}

const spotsOf = (measures: ReadonlyMap<number, Chord[]>): Spot[] =>
  [...measures].sort((a, b) => a[0] - b[0]).flatMap(([measure, chords]) => chords.map((c, i) => ({ measure, order: i + 1, lanes: c.lanes })));

const hasKeys = (s: Spot) => s.lanes.some((l) => l !== 0);
const lookOf = (s: Spot) => `${s.measure}小節目の${s.order}番目`;

/** その並びで降ってくる画面上のレーン。皿は動かない */
const onScreen = (lanes: readonly number[], pattern: string) => chordText(lanes.map((l) => (l === 0 ? 0 : pattern.indexOf(String(l)) + 1)).sort((a, b) => a - b));

/** 候補をいちばん細かく見分けられる、いちばん早い所。どこでも見分けられなければ null */
function splitSpot(spots: readonly Spot[], patterns: readonly string[]): Spot | null {
  const kinds = (s: Spot) => new Set(patterns.map((p) => onScreen(s.lanes, p))).size;
  const most = Math.max(1, ...spots.map(kinds));
  return most > 1 ? spots.find((s) => kinds(s) === most)! : null;
}

/** いちばん差がつく小節に出る形のうち、交互押しになるといちばん得なもの。得な形がなければ null */
export function keyFigure(figures: readonly Figure[], decisive: readonly { measures: readonly number[] }[], gains: readonly number[]): Figure | null {
  const hardest = decisive[0]?.measures ?? [];
  const rated = figures
    .filter((f) => f.measures.some((m) => hardest.includes(m)))
    .map((figure) => ({ figure, gain: average(SHAPES.flatMap((s, i) => (separates(s.scratchHand, figure.groups) ? [gains[i]!] : []))) }))
    .filter((r) => r.gain > 0);
  return rated.sort((a, b) => b.gain - a.gain)[0]?.figure ?? null;
}

/** R-RANDOM で出る 12 通りを、曲の最初の同時押しが降ってくるレーンごとにまとめ、良い順に返す */
export function rRandomGuide(measures: ReadonlyMap<number, Chord[]>, gains: readonly number[], hard: Figure | null, side: PlaySideKey) {
  const spots = spotsOf(measures);
  const start = spots.find(hasKeys);
  if (!start) return null;
  const { hits, topRatios } = hitFlags(gains);
  const rated = R_RANDOM_PATTERNS.map((pattern) => {
    const keys = [...patternForLookup(pattern, side)].map(Number);
    const scratchHand = keys.slice(0, 3);
    const outer = keys.slice(5);
    const i = SHAPES.findIndex((s) => s.scratchHand.every((l) => scratchHand.includes(l)) && s.outer.every((l) => outer.includes(l)));
    const hardAlternates = hard && separates(scratchHand, hard.groups);
    const tier: RRandomTier = hits[i] && hardAlternates !== false ? "当たり" : topRatios[i]! <= COMPROMISE_RATIO ? "妥協" : "見送り";
    return { pattern, tier, gain: gains[i]!, topRatio: topRatios[i]!, hardAlternates };
  }).sort((a, b) => b.gain - a.gain);

  const groups = new Map<string, typeof rated>();
  for (const r of rated) {
    const lanes = onScreen(start.lanes, r.pattern);
    groups.set(lanes, [...(groups.get(lanes) ?? []), r]);
  }
  const chance = (tier: RRandomTier) => percent(rated.filter((r) => r.tier === tier).length / rated.length);
  return {
    startChord: { look: lookOf(start), notes: chordText(start.lanes), isFirstNote: start === spots[0] },
    hardFigure: hard && { keys: hard.groups.map((g) => g.join("・")).join(" ⇄ "), measures: rangesText(hard.measures) },
    tierPercent: { 当たり: chance("当たり"), 妥協: chance("妥協"), 見送り: chance("見送り") },
    starts: [...groups].map(([lanes, members]) => {
      const next = splitSpot(spots, members.map((m) => m.pattern));
      return {
        lanes,
        nextCheck: next && { look: lookOf(next), notes: chordText(next.lanes) },
        patterns: members.map((m) => ({
          pattern: m.pattern,
          tier: m.tier,
          nextLanes: next && onScreen(next.lanes, m.pattern),
          exGain: round1(m.gain),
          topPercent: percent(m.topRatio),
          hardAlternates: m.hardAlternates,
        })),
      };
    }),
  };
}
