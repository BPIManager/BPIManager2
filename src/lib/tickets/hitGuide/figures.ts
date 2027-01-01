import type { Chart } from "@bpim/textage";
import { extractPresses, NORMAL, type Press, scoreTable } from "@bpim/lane-ticket";
import { OPTION_PATTERNS, R_RANDOM_PATTERNS } from "@/lib/tickets/playOptions";
import { percent, round1 } from "@/lib/tickets/rounding";
import { patternForLookup } from "@/lib/tickets/songPatterns";
import type { PlaySideKey } from "@/types/songs/playOptions";
import { chordText } from "./notation";
import { average, gainsOf, hitFlags, SHAPES } from "./shapes";

/** 2 つの鍵盤の組が 1 打ずつ入れ替わる形。組が左右の手に分かれれば交互押しになる */
export interface Figure {
  groups: [number[], number[]];
  name: string;
  /** 正規での並びの例（最初に出る所） */
  example: string;
  /** この形で押す回数 */
  presses: number;
  measures: number[];
}

/** トリルとみなす最短の長さ（4545 のような 2 往復） */
const MIN_PRESSES = 4;
const EXAMPLE_PRESSES = 8;

const overlaps = (a: Press | undefined, b: Press | undefined) => !a || !b || a.lanes.some((l) => b.lanes.includes(l));

/**
 * 隣り合う押しで同じ鍵盤を使わず、1 つおきに同じ鍵盤へ戻る区間に分ける。
 * 戻らない押しが 2 つ続いたら、階段や乱打に移ったとみなして切る（軸の反対側は毎回変わるので、1 つおきなら切らない）
 */
function alternatingRuns(presses: readonly Press[]): Press[][] {
  const runs: Press[][] = [];
  let run: Press[] = [];
  let sides: [Set<number>, Set<number>] = [new Set(), new Set()];
  for (const p of presses) {
    const clash = p.lanes.some((l) => sides[(run.length + 1) % 2]!.has(l));
    const drifted = !overlaps(p, run.at(-2)) && !overlaps(run.at(-1), run.at(-3));
    if (run.length > 0 && (p.link === 0 || clash || drifted)) {
      runs.push(run);
      // ぶつかった所の直前の押しは、次の区間の始まりにもなる
      const prev = run.at(-1)!;
      const carry = p.link > 0 && !p.lanes.some((l) => prev.lanes.includes(l));
      run = carry ? [prev] : [];
      sides = [new Set(carry ? prev.lanes : []), new Set()];
    }
    p.lanes.forEach((l) => sides[run.length % 2]!.add(l));
    run.push(p);
  }
  return [...runs, run];
}

/** 区間の片側で、2 回以上出る鍵盤。たまたま 1 回混ざった鍵盤は形に含めない */
function repeatedLanes(presses: readonly Press[]): number[] {
  return [1, 2, 3, 4, 5, 6, 7].filter((l) => presses.filter((p) => p.lanes.includes(l)).length >= 2);
}

function nameOf([a, b]: [number[], number[]], run: readonly Press[]): string {
  if (a.length === 1 && b.length === 1) return "トリル";
  if (a.length === 1 || b.length === 1) return "軸";
  const full = run.filter((p, i) => p.lanes.length === [a, b][i % 2]!.length).length;
  return a.length === 2 && b.length === 2 && full >= run.length * 0.75 ? "二重トリル" : "同時押しや乱打の交互";
}

/** 譜面に繰り返し出る交互の形を、押す回数の多い順に返す。同じ鍵盤の組は 1 つにまとめる */
export function findFigures(chart: Pick<Chart, "notes" | "holds">, limit: number): Figure[] {
  const measureOf = new Map(chart.notes.map((n) => [n.index, n.measure]));
  const figures = new Map<string, Figure>();
  for (const run of alternatingRuns(extractPresses(chart))) {
    if (run.length < MIN_PRESSES) continue;
    const groups: [number[], number[]] = [repeatedLanes(run.filter((_, i) => i % 2 === 0)), repeatedLanes(run.filter((_, i) => i % 2 === 1))];
    const covered = run.filter((p, i) => p.lanes.some((l) => groups[i % 2]!.includes(l))).length;
    if (groups.some((g) => g.length === 0) || covered < run.length * 0.8) continue;
    const key = groups.map((g) => g.join("")).sort().join("|");
    const measures = run.map((p) => measureOf.get(p.notes[0]!)!);
    const known = figures.get(key);
    if (known) {
      known.presses += run.length;
      known.measures = [...new Set([...known.measures, ...measures])];
    } else {
      const example = run.slice(0, EXAMPLE_PRESSES).map((p) => chordText(p.lanes)).join("→");
      figures.set(key, { groups, name: nameOf(groups, run), example, presses: run.length, measures: [...new Set(measures)] });
    }
  }
  return [...figures.values()].sort((a, b) => b.presses - a.presses).slice(0, limit);
}

/** 組が左右の手にちょうど分かれるか */
export const separates = (scratchHand: readonly number[], [a, b]: Figure["groups"]) => {
  const on = (g: number[]) => g.filter((l) => scratchHand.includes(l)).length;
  return (on(a) === a.length && on(b) === 0) || (on(a) === 0 && on(b) === b.length);
};

/** [3, 4, 5, 9] → "3-5, 9" */
export function rangesText(measures: readonly number[]): string {
  const ranges: [number, number][] = [];
  for (const m of [...measures].sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last && m === last[1] + 1) last[1] = m;
    else ranges.push([m, m]);
  }
  return ranges.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(", ");
}

/** 得かどうかを調べる形の数（押す回数の多い順） */
export const CANDIDATES = 8;

/**
 * 譜面の主な形を、交互押しになったときに得な順に返す
 * @param gains 型ごとの点。小節範囲を重く数えた点で当たりを決めるときに渡す
 */
export function chartFigures(chart: Pick<Chart, "notes" | "holds">, side: PlaySideKey, limit: number, gains = gainsOf(scoreTable(extractPresses(chart)))) {
  const figures = describeFigures(findFigures(chart, CANDIDATES), side, gains);
  return figures.sort((a, b) => (b.whenAlternating?.averageExGain ?? -Infinity) - (a.whenAlternating?.averageExGain ?? -Infinity)).slice(0, limit);
}

/** 形ごとに、交互押しになる条件・そのときに当たりである確率・オプション別にそうなる確率を付ける */
export function describeFigures(figures: readonly Figure[], side: PlaySideKey, gains: readonly number[]) {
  // OPTION_PATTERNS は 1P で見た並びなので、先頭の 3 つが皿側の手になる
  const handOf = (pattern: string) => [...pattern].slice(0, 3).map(Number);
  const share = (patterns: readonly string[], f: Figure) => percent(patterns.filter((p) => separates(handOf(p), f.groups)).length / patterns.length);
  const regular = patternForLookup(NORMAL.join(""), side);
  const mirror = OPTION_PATTERNS.find((p) => p !== regular && !R_RANDOM_PATTERNS.includes(p))!;
  const { hits } = hitFlags(gains);
  return figures.map((f) => {
    const split = SHAPES.flatMap((s, i) => (separates(s.scratchHand, f.groups) ? [i] : []));
    return {
      name: f.name,
      keys: f.groups.map((g) => g.join("・")).join(" ⇄ "),
      example: f.example,
      presses: f.presses,
      measures: rangesText(f.measures),
      alternatesWhen: split.length > 0 ? `${f.groups[0].join("・")}と${f.groups[1].join("・")}が別々の手に分かれる` : null,
      whenAlternating: split.length > 0 ? { hitPercent: percent(average(split.map((i) => (hits[i] ? 1 : 0)))), averageExGain: round1(average(split.map((i) => gains[i]!))) } : null,
      alternatingPercent: {
        正規: share([regular], f),
        MIRROR: share([mirror], f),
        "R-RANDOM": share(R_RANDOM_PATTERNS, f),
        RANDOM: percent(split.length / SHAPES.length),
      },
    };
  });
}
