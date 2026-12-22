/**
 * 得意・苦手の判定の良し悪しを数字で出す。ver.33 の ☆12 のスコアで、得意と苦手の数の偏りと、曲を半分に分けても同じ判定になるかを見る。
 *
 * Usage: pnpm eval-tendency
 */
import type { ElementId } from "@bpim/chart-detect";
import type { Weighted } from "@/lib/elementTendency/elements";
import { localDb, readScores } from "./local";

const LEVEL = 12;
/** 数える人の、プレーした曲の数の下限 */
const MIN_PLAYED = 100;
/** 半分の分け方を変えて平均する回数 */
const SPLITS = 4;

type Bpis = Map<number, number>;
type Verdict = ReturnType<typeof import("@/lib/elementTendency/compare").compareBpi>;

const sumOf = (values: readonly number[]) => values.reduce((sum, v) => sum + v, 0);
const percent = (n: number, of: number) => `${of > 0 ? Math.round((100 * n) / of) : 0}%`.padStart(4);

/** 毎回同じ値になる乱数 */
function seededRandom(seed: number) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

function correlation(pairs: readonly (readonly [number, number])[]): number {
  const [mx, my] = [0, 1].map((k) => sumOf(pairs.map((p) => p[k]!)) / pairs.length) as [number, number];
  const products = sumOf(pairs.map(([x, y]) => (x - mx) * (y - my)));
  return products / Math.sqrt(sumOf(pairs.map(([x]) => (x - mx) ** 2)) * sumOf(pairs.map(([, y]) => (y - my) ** 2)));
}

async function loadBpis() {
  await localDb();
  const { songMasterRepo } = await import("@/lib/db/domains/songs/master");
  const { BpiCalculator } = await import("@/lib/bpi");
  const songs = (await songMasterRepo.getSongMasterWithDef()).filter((s) => s.difficultyLevel === LEVEL);
  const scores = await readScores(songs.map((s) => s.songId), LEVEL);
  const byUser = new Map<number, Bpis>();
  for (const song of songs)
    for (const [user, exScore] of scores[song.songId] ?? []) {
      const bpi = BpiCalculator.calc(exScore, song);
      if (bpi !== null) byUser.set(user, (byUser.get(user) ?? new Map<number, number>()).set(song.songId, bpi));
    }
  return { songs, players: [...byUser.values()].filter((bpis) => bpis.size >= MIN_PLAYED) };
}

async function main() {
  const { songs, players } = await loadBpis();
  const { compareBpi } = await import("@/lib/elementTendency/compare");
  const { buildElementSongs } = await import("@/lib/elementTendency/elements");
  const { SongBpiOffsetTally } = await import("@/lib/elementTendency/offsets");
  const { getElementProfiles } = await import("@/lib/songElements/profiles");

  const tally = new SongBpiOffsetTally();
  for (const bpis of players) tally.add(bpis);
  const offsets = new Map(tally.results().map((r) => [r.songId, r.bpiOffset]));
  const adjusted = players.map((bpis) => new Map([...bpis].map(([id, bpi]) => [id, bpi - (offsets.get(id) ?? 0)])));
  const elementSongs = buildElementSongs(songs, await getElementProfiles());

  const judge = (bpis: Bpis, own: Weighted<{ songId: number }>[], use: (songId: number) => boolean): Verdict =>
    compareBpi(
      own.flatMap(({ songId, weight }) => (bpis.has(songId) && use(songId) ? [{ bpi: bpis.get(songId)!, weight }] : [])),
      [...bpis].flatMap(([id, bpi]) => (use(id) ? [bpi] : [])),
    );
  const random = seededRandom(3);
  const halves = Array.from({ length: SPLITS }, () => new Set(songs.filter(() => random() < 0.5).map((s) => s.songId)));

  const report = (element: ElementId, own: Weighted<{ songId: number }>[]) => {
    const verdicts = adjusted.map((bpis) => judge(bpis, own, () => true).verdict);
    const pairs = halves.flatMap((half) => adjusted.map((bpis) => [judge(bpis, own, (id) => half.has(id)), judge(bpis, own, (id) => !half.has(id))] as const)).filter(([a, b]) => a.verdict && b.verdict);
    const clear = pairs.filter(([a]) => a.verdict !== "even");
    const r = correlation(pairs.map(([a, b]) => [a.bpiGap!, b.bpiGap!] as const));
    const count = (v: string) => percent(verdicts.filter((x) => x === v).length, verdicts.length);
    // 半分の曲での相関を、全曲で測ったときの値に直す
    console.log(`${element.padEnd(13)} ${String(own.length).padStart(3)} 曲  得意${count("strong")} 苦手${count("weak")}  残り半分でも同じ${percent(clear.filter(([a, b]) => a.verdict === b.verdict).length, clear.length)}  差の再現性 ${((2 * r) / (1 + r)).toFixed(2)}`);
  };
  console.log(`${adjusted.length} 人`);
  for (const [element, own] of elementSongs) report(element, own);
  process.exit(0);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
