/**
 * 当たり譜面の点（@bpim/lane-ticket）が、実際のプレーの判定とどれだけ合うかを調べる。
 * 動画分析の結果（result.json）を集めたフォルダを渡す。人ごとの結果は出さない。
 *
 * RANDOM の並びは抽選なので「実際の並びの点 − 抽選で出うる並びの平均」は譜面の難しさや人の上手さと関係しない。
 * その差が、押しごとの失点の差をどれだけ説明するかを見る。傾きは 1 が見込みどおり、0 が無関係。
 *
 * Usage: TEXTAGE_CACHE_DIR=.cache/textage pnpm eval-lanes <フォルダ>（ファイル名の _ より前を、同じ人の印として使う）
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { decodeSjis, parseChart, type Difficulty } from "@bpim/textage";
import { DEFAULT_WEIGHTS, extractPresses, formatPattern, MIRROR, NORMAL, RULE_IDS, scoreTable, tableScore, type Press, type RuleId, type Weights } from "@bpim/lane-ticket";

const LOSS: Record<string, number> = { pg: 0, gr: 0.5, gd: 1, bd: 1, poor: 1 };
/** 並びの特定がこれより不確かなプレーは使わない */
const MIN_MATCH = 0.95;

interface Result {
  chart: { tag: string; difficulty: Difficulty; notes: number };
  layout: { profile: string };
  mapping: { perm: number[]; match: number; shifting: boolean };
  analysis: { judged: [number, string, ...unknown[]][] };
}

/** 押し 1 つ分。gain は点の差（EX スコア、内訳ごと） */
interface Row {
  person: string;
  play: number;
  drawn: boolean;
  notes: number;
  loss: number;
  bucket: string;
  gain: Record<RuleId, number>;
}

const total = (gain: Record<RuleId, number>) => RULE_IDS.reduce((s, r) => s + gain[r], 0);

/** 並びに関係しない難しさの目安：前の押しとの間・同時に押す数・皿の近さ */
function bucketOf(p: Press, prev: Press | undefined): string {
  const gap = prev ? p.ms - prev.ms : Infinity;
  return `${[60, 80, 95, 110, 130, 170, 250].filter((x) => gap >= x).length}/${Math.min(p.lanes.length, 4)}/${p.scratch > 0}/${p.held.length > 0}`;
}

/** 続きの負担は 4 回目で頭打ちなので、3 つ前から数えれば足りる */
const WINDOW = 3;
/** 1 つの項目だけを数える重み */
const ONLY = RULE_IDS.map((k) => Object.fromEntries(RULE_IDS.map((x) => [x, x === k ? DEFAULT_WEIGHTS[k] : 0])) as Weights);
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** 項目ごとの、実際の並びの点 − 5040 通りの平均。左手の 3 レーンも 6・7 番の 2 レーンも、どの選び方も同じ確率で出る */
function gainsOf(presses: Press[], order: number[], side: "1P" | "2P"): number[] {
  return ONLY.map((weights) => {
    const t = scoreTable(presses, { weights });
    return tableScore(t, order, side) - mean(t.left) - mean(t.outer);
  });
}

function rowsOf(r: Result, presses: Press[], person: string, play: number): Row[] {
  const side = r.layout.profile.startsWith("2p") ? "2P" : "1P";
  const judged = new Map(r.analysis.judged.map(([i, j]) => [i, j]));
  const { perm } = r.mapping;
  const drawn = ![formatPattern(NORMAL), formatPattern(MIRROR)].includes(formatPattern(perm));
  return presses.flatMap((p, i) => {
    const losses = p.notes.flatMap((n) => (judged.has(n) ? [LOSS[judged.get(n)!]!] : []));
    if (losses.length === 0) return [];
    // 押しを 1 つ増やしたときの点の増え方が、その押しの点
    const upTo = presses.slice(Math.max(0, i - WINDOW), i + 1);
    const before = gainsOf(upTo.slice(0, -1), perm, side);
    const gain = Object.fromEntries(gainsOf(upTo, perm, side).map((v, k) => [RULE_IDS[k], v - before[k]!])) as Record<RuleId, number>;
    return [{ person, play, drawn, notes: losses.length, loss: losses.reduce((a, b) => a + b, 0), bucket: bucketOf(p, presses[i - 1]), gain }];
  });
}

/** プレーごと・難しさの目安ごとの平均を引いた、失点の残り */
function residuals(rows: Row[]): number[] {
  const rate = new Map<string, { loss: number; notes: number }>();
  const add = (key: string, r: Row) => {
    const v = rate.get(key) ?? { loss: 0, notes: 0 };
    rate.set(key, { loss: v.loss + r.loss, notes: v.notes + r.notes });
  };
  for (const r of rows) add(`b${r.bucket}`, r);
  const first = rows.map((r) => r.loss - (r.notes * rate.get(`b${r.bucket}`)!.loss) / rate.get(`b${r.bucket}`)!.notes);
  const byPlay = new Map<number, { sum: number; notes: number }>();
  rows.forEach((r, i) => {
    const v = byPlay.get(r.play) ?? { sum: 0, notes: 0 };
    byPlay.set(r.play, { sum: v.sum + first[i]!, notes: v.notes + r.notes });
  });
  return rows.map((r, i) => first[i]! - (r.notes * byPlay.get(r.play)!.sum) / byPlay.get(r.play)!.notes);
}

/** 点の差に対する、失点の残りの傾きと、人をまとまりとした標準誤差 */
function slope(rows: Row[], rest: number[], pick: (r: Row) => number): { b: number; se: number } {
  // 点 1 は EX 1 点 = 失点 0.5。良い並びほど失点が減るので符号を反転する
  const x = rows.map((r) => -pick(r) / 2);
  const xx = x.reduce((s, v, i) => s + (v * v) / rows[i]!.notes, 0);
  const b = x.reduce((s, v, i) => s + (v * rest[i]!) / rows[i]!.notes, 0) / xx;
  const byPerson = new Map<string, number>();
  rows.forEach((r, i) => byPerson.set(r.person, (byPerson.get(r.person) ?? 0) + (x[i]! * (rest[i]! - b * x[i]!)) / r.notes));
  return { b, se: Math.sqrt([...byPerson.values()].reduce((s, v) => s + v * v, 0)) / xx };
}

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("result.json を集めたフォルダを指定してください");
  const cache = process.env.TEXTAGE_CACHE_DIR ?? path.join(".cache", "textage");
  const pages = new Map<string, string>();
  for (const v of await readdir(cache, { withFileTypes: true })) {
    if (v.isDirectory()) for (const f of await readdir(path.join(cache, v.name))) pages.set(path.basename(f, ".html"), path.join(cache, v.name, f));
  }
  const rows: Row[] = [];
  const seen = new Set<string>();
  let used = 0;
  for (const f of (await readdir(dir)).filter((x) => x.endsWith(".json")).sort()) {
    const r = JSON.parse(await readFile(path.join(dir, f), "utf8")) as Result;
    const page = pages.get(r.chart.tag);
    const key = JSON.stringify([r.chart, r.mapping.perm, r.analysis.judged.slice(0, 200)]);
    if (r.mapping.shifting || r.mapping.match < MIN_MATCH || !page || seen.has(key)) continue;
    const chart = parseChart(decodeSjis(new Uint8Array(await readFile(page)).buffer), r.chart.difficulty);
    if (chart.notes.length !== r.chart.notes) continue;
    seen.add(key);
    rows.push(...rowsOf(r, extractPresses(chart), f.split("_")[0]!, used++));
  }
  const report = (label: string, group: Row[]) => {
    const rest = residuals(group);
    const all = slope(group, rest, (r) => total(r.gain));
    console.log(`\n${label}：${new Set(group.map((r) => r.play)).size} プレー・${new Set(group.map((r) => r.person)).size} 人・${group.length} 押し`);
    console.log(`  点の合計  傾き ${all.b.toFixed(2)} ± ${all.se.toFixed(2)}`);
    for (const k of RULE_IDS) {
      if (!group.some((r) => r.gain[k] !== 0)) continue;
      const s = slope(group, rest, (r) => r.gain[k]);
      console.log(`  ${k.padEnd(14)} ${s.b.toFixed(2)} ± ${s.se.toFixed(2)}`);
    }
  };
  report("RANDOM・R-RANDOM（抽選）", rows.filter((r) => r.drawn));
  report("正規・MIRROR", rows.filter((r) => !r.drawn));
}

void main();
