/**
 * 譜面の要素（@bpim/chart-detect）の良し悪しを数字で出す。判定を変えたら、変える前と後で比べる。
 *
 * Usage:
 *   pnpm eval-elements                                             # 入っている版
 *   pnpm eval-elements --detect ../@bpim-chart-detect/dist/index.js  # 手元で作った版
 *   pnpm eval-elements --scores                                    # スコアの予想誤差も出す
 *   pnpm eval-elements --level 11                                  # ☆11 で測る（既定は ☆12）
 */
import { fork } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { ChartInput, ElementId } from "@bpim/chart-detect";
import type { SkillSong } from "@/lib/elementTendency/skill";
import { loadCharts, localDb, readScores } from "./local";

const SHARDS = 10;
/** 強い小節の割合がこれだけ動いたら、変わったとみなす */
const MOVED = 0.03;

type Detect = typeof import("@bpim/chart-detect");
type Row = Record<string, { share: number; strength: number; average: number; main: boolean }>;
type Variant = "slow" | "fast" | "mirror";
interface ChartResult {
  songId: number;
  title: string;
  difficulty: string;
  level: number;
  base: Row;
  /** 予想用の譜面の量。出さない版では空 */
  features: number[];
  variants: Record<Variant, Row>;
  /** 鏡像にすると印の付くノーツが変わる要素 */
  asymmetric: ElementId[];
}
interface Ruling {
  title: string;
  difficulty: string;
  main: ElementId[];
  notMain: ElementId[];
}

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const LEVEL = Number(arg("--level") ?? 12);
/** chartFeatures は 0.2.0 から */
type WithFeatures = { chartFeatures?: (chart: ChartInput) => Record<string, number> };
const loadDetect = async (): Promise<Omit<Detect, keyof WithFeatures> & WithFeatures> => (arg("--detect") ? import(pathToFileURL(path.resolve(arg("--detect")!)).href) : import("@bpim/chart-detect"));

const stretch = (c: ChartInput, f: number): ChartInput => ({
  ...c,
  notes: c.notes.map((n) => ({ ...n, ms: n.ms * f })),
  holds: c.holds.map((h) => ({ ...h, start: { ...h.start, ms: h.start.ms * f }, end: { ...h.end, ms: h.end.ms * f } })),
  measureMs: Object.fromEntries(Object.entries(c.measureMs).map(([k, v]) => [k, v * f])),
  tempo: { ms: c.tempo.ms.map((x) => x * f), bpm: c.tempo.bpm.map((x) => x / f) },
});
const flip = (lane: number) => (lane > 0 ? 8 - lane : 0);
const mirror = (c: ChartInput): ChartInput => ({ ...c, notes: c.notes.map((n) => ({ ...n, lane: flip(n.lane) })), holds: c.holds.map((h) => ({ ...h, lane: flip(h.lane) })) });

async function measure(shard: number): Promise<ChartResult[]> {
  const { analyzeChart, summarizeChart, chartFeatures, NOTE_ELEMENTS } = await loadDetect();
  const rowOf = (c: ChartInput): Row => Object.fromEntries(summarizeChart(analyzeChart(c)).map(({ element, share, strength, average, main }) => [element, { share, strength, average, main }]));
  const rulings = await readRulings();
  // 裁定には ☆11 の譜面もある。揺れの集計には ☆12 だけを使う
  const [own, lower] = await Promise.all([loadCharts(LEVEL, shard, SHARDS), loadCharts(LEVEL - 1, shard, SHARDS, (s) => rulings.some((r) => r.title === s.title && r.difficulty === s.difficulty))]);
  return [...own.map((c) => ({ ...c, level: LEVEL })), ...lower.map((c) => ({ ...c, level: LEVEL - 1 }))].map(({ songId, title, difficulty, level, chart }) => {
    const [a, b] = [analyzeChart(chart).notes, analyzeChart(mirror(chart)).notes];
    return {
      songId,
      title,
      difficulty,
      level,
      base: rowOf(chart),
      features: Object.values(chartFeatures?.(chart) ?? {}),
      variants: { slow: rowOf(stretch(chart, 1.02)), fast: rowOf(stretch(chart, 1 / 1.02)), mirror: rowOf(mirror(chart)) },
      asymmetric: NOTE_ELEMENTS.filter((e) => String(a[e]) !== String(b[e])),
    };
  });
}

const readRulings = async () => JSON.parse(await readFile(new URL("./rulings.json", import.meta.url), "utf8")) as Ruling[];

/** このファイルを別のプロセスで動かし、送り返された結果を受け取る */
const runChild = <T>(args: string[], input?: unknown) =>
  new Promise<T>((resolve, reject) => {
    const child = fork(fileURLToPath(import.meta.url), [...process.argv.slice(2), ...args]);
    let got: { result: T } | null = null;
    child.on("message", (m) => (got = m as { result: T }));
    child.on("exit", (code) => (code === 0 && got ? resolve(got.result) : reject(new Error(`${args.join(" ")} が失敗した（${code}）`))));
    if (input !== undefined) child.send(input as object);
  });
const reply = (result: unknown) => process.send!({ result }, () => process.exit(0));

const runShards = async () => (await Promise.all(Array.from({ length: SHARDS }, (_, i) => runChild<ChartResult[]>(["--shard", String(i)])))).flat();

const mains = (row: Row) => Object.keys(row).filter((e) => row[e]!.main);
const percent = (n: number, of: number) => `${((100 * n) / of).toFixed(1)}%`;

function reportRulings(charts: ChartResult[], rulings: Ruling[]) {
  const count = { main: [0, 0], notMain: [0, 0] };
  for (const { title, difficulty, main, notMain } of rulings) {
    const c = charts.find((x) => x.title === title && x.difficulty === difficulty);
    if (!c) {
      console.log(`  譜面がない: ${title} [${difficulty}]`);
      continue;
    }
    const got = mains(c.base);
    const missing = main.filter((e) => !got.includes(e));
    const extra = notMain.filter((e) => got.includes(e));
    count.main[0]! += main.length - missing.length;
    count.main[1]! += main.length;
    count.notMain[0]! += notMain.length - extra.length;
    count.notMain[1]! += notMain.length;
    if (missing.length + extra.length > 0) console.log(`  ${title} [${difficulty}] 主な要素 ${got.join(" ") || "なし"}${missing.length ? ` / 足りない ${missing.join(" ")}` : ""}${extra.length ? ` / 余分 ${extra.join(" ")}` : ""}`);
  }
  console.log(`裁定: 主な要素になるべき ${count.main.join("/")}、なるべきでない ${count.notMain.join("/")}`);
}

function reportStability(charts: ChartResult[]) {
  const n = charts.length;
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((e) => b.includes(e));
  for (const [v, label] of [["slow", "速さ +2%"], ["fast", "速さ −2%"], ["mirror", "鏡像"]] as const)
    console.log(`${label}: 主な要素の組が変わる譜面 ${percent(charts.filter((c) => !same(mains(c.base), mains(c.variants[v]))).length, n)}`);
  console.log(`鏡像で印の付くノーツが変わる譜面: ${charts.filter((c) => c.asymmetric.length > 0).length}/${n}`);
  console.log(`要素           ±2% で割合が ${MOVED} 以上動く  主な要素に出入り  鏡像で印が変わる  主な要素の譜面`);
  for (const e of Object.keys(charts[0]!.base)) {
    const moved = charts.filter((c) => (["slow", "fast"] as const).some((v) => Math.abs(c.variants[v][e]!.share - c.base[e]!.share) >= MOVED)).length;
    const asym = charts.filter((c) => c.asymmetric.includes(e as ElementId)).length;
    const swapped = charts.filter((c) => (["slow", "fast"] as const).some((v) => c.variants[v][e]!.main !== c.base[e]!.main)).length;
    console.log(`  ${e.padEnd(13)} ${percent(moved, n).padStart(8)} ${String(swapped).padStart(16)} ${String(asym).padStart(16)} ${String(charts.filter((c) => c.base[e]!.main).length).padStart(16)}`);
  }
}

const FOLDS = 5;
const MIN_PLAYED = 150;

type Played = { songId: number; exScore: number }[];
interface FitInput {
  songs: SkillSong[];
  /** 特徴量の組。songs と同じ並び */
  featureSets: number[][][];
  users: Played[];
}
type FitResult = { sum: number; n: number }[];

/** 1 人ずつ、スコアを 5 つに分け、残りから出した実力で予想したときの z の誤差の 2 乗の和 */
async function fit({ songs, featureSets, users }: FitInput): Promise<FitResult> {
  const { fitSkill, standardize } = await import("@/lib/elementTendency/skill");
  const { tOf } = await import("@bpim/bpicalc");
  const byId = new Map(songs.map((s) => [s.songId, s]));
  return featureSets.map((rows) => {
    const features = standardize(new Map(rows.map((x, i) => [songs[i]!.songId, x])));
    const total = { sum: 0, n: 0 };
    for (const played of users)
      for (let f = 0; f < FOLDS; f++) {
        const model = fitSkill(
          played.filter((_, k) => k % FOLDS !== f).map((r) => ({ ...r, weight: 1 })),
          byId,
          features,
        );
        if (!model) continue;
        for (const { songId, exScore } of played.filter((_, k) => k % FOLDS === f)) {
          const s = byId.get(songId)!;
          const z = features.get(songId)!.reduce((t, v, j) => t + v * model.theta[j + 1]!, model.theta[0]!);
          total.sum += ((tOf(exScore, s.notes * 2) - s.mu) / s.sigma - z) ** 2;
          total.n++;
        }
      }
    return total;
  });
}

/** 予想に使う曲と、ver.33 のそのレベルを MIN_PLAYED 曲以上プレーした人のスコア */
async function loadScores(): Promise<{ songs: SkillSong[]; users: Played[] }> {
  const db = await localDb();
  const { sql } = await import("kysely");
  const defs = await sql<{ songId: number; notes: number; mu: number; sigma: number; residualVar: number | null }>`
    select g.songId, g.notes, d.mu, d.sigma, d.residualVar from songs g join songDef d on d.songId = g.songId and d.isCurrent = 1
    where g.difficultyLevel = ${LEVEL} and g.deletedAt is null and d.mu is not null and d.sigma > 0`.execute(db);
  const songs = defs.rows.map((s) => ({ songId: s.songId, notes: Number(s.notes), mu: Number(s.mu), sigma: Number(s.sigma), residualVar: s.residualVar === null ? null : Number(s.residualVar) }));
  const bySong = await readScores(songs.map((s) => s.songId), LEVEL);
  const byUser = new Map<number, Played>();
  for (const { songId, notes } of songs)
    for (const [user, exScore] of bySong[songId] ?? []) {
      // スコアレート 50% 未満は、途中でやめたものとみなす（fitSkill と同じ）
      if (exScore >= notes) byUser.set(user, [...(byUser.get(user) ?? []), { songId, exScore }]);
    }
  return { songs, users: [...byUser.values()].filter((rows) => rows.length >= MIN_PLAYED) };
}

async function reportPrediction(charts: ChartResult[], loaded: ReturnType<typeof loadScores>) {
  const { SONG_ELEMENTS } = await import("@/constants/iidx/songElements");
  const { songs: all, users } = await loaded;
  const rowOf = new Map(charts.map((c) => [c.songId, c.base]));
  const songs = all.filter((s) => rowOf.has(s.songId));
  const featuresOf = new Map(charts.map((c) => [c.songId, c.features]));
  const elementsOf = (s: SkillSong) => [s.mu, ...SONG_ELEMENTS.map((e) => Math.sqrt(rowOf.get(s.songId)![e]?.share ?? 0))];
  const sets: [string, number[][]][] = [
    ["実力と mu だけ", songs.map((s) => [s.mu])],
    ["要素を足す", songs.map(elementsOf)],
    ...(charts[0]!.features.length > 0 ? [["要素と譜面の量を足す", songs.map((s) => [...elementsOf(s), ...featuresOf.get(s.songId)!])] as [string, number[][]]] : []),
  ];
  const known = users.map((rows) => rows.filter((r) => rowOf.has(r.songId)));
  const parts = await Promise.all(Array.from({ length: SHARDS }, (_, i) => runChild<FitResult>(["--fit"], { songs, featureSets: sets.map(([, x]) => x), users: known.filter((_, k) => k % SHARDS === i) } satisfies FitInput)));
  sets.forEach(([label], k) => {
    const [sum, n] = [parts.reduce((t, p) => t + p[k]!.sum, 0), parts.reduce((t, p) => t + p[k]!.n, 0)];
    console.log(`予想誤差（z の RMSE、${users.length} 人・${n} 件） ${label}: ${Math.sqrt(sum / n).toFixed(4)}`);
  });
}

async function main() {
  if (process.argv.includes("--fit")) return void process.once("message", async (input) => reply(await fit(input as FitInput)));
  if (arg("--shard") !== undefined) return reply(await measure(Number(arg("--shard"))));
  const scores = process.argv.includes("--scores") ? loadScores() : null;
  const all = await runShards();
  const charts = all.filter((c) => c.level === LEVEL);
  console.log(`☆${LEVEL} ${charts.length} 譜面（DETECT_VERSION ${(await loadDetect()).DETECT_VERSION}）`);
  reportRulings(all, await readRulings());
  reportStability(charts);
  if (scores) await reportPrediction(charts, scores);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
