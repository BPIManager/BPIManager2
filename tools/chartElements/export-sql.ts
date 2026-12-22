/**
 * 入っている版の @bpim/chart-detect で ☆10〜12 の全譜面を解析し、chartElements・chartFeatures を入れ替える SQL を作る。
 * 手元の DB は楽曲マスタを読むだけで、書き込まない。譜面は保存済みの textage ページだけを使う。
 *
 * Usage: pnpm export-chart-elements [出力先（既定 .cache/chart-elements-v<版>.sql）]
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { DETECT_VERSION } from "@bpim/chart-detect";
import { escape } from "mysql2";
import { localDb } from "../evals/local";

type Row = Record<string, string | number>;

/** 1 つの INSERT に入れる行数 */
const CHUNK = 500;

function insert(table: string, rows: Row[]): string[] {
  const columns = Object.keys(rows[0]!);
  const values = rows.map((r) => `(${columns.map((c) => escape(r[c])).join(",")})`);
  return Array.from({ length: Math.ceil(rows.length / CHUNK) }, (_, i) => `INSERT INTO ${table} (${columns.join(",")}) VALUES\n${values.slice(i * CHUNK, (i + 1) * CHUNK).join(",\n")};`);
}

const SAME_CHART = "a.songId = c.songId AND a.title = c.title AND a.difficulty = c.difficulty";

/** 一時表に入れて、songId と曲名・難易度が楽曲マスタと合う譜面だけを本番の表へ移す */
function toSql(charts: Row[], elements: Row[], features: Row[]): string {
  const move = (table: string, from: string, rows: Row[]) => {
    const columns = Object.keys(rows[0]!);
    return [
      `DELETE t FROM ${table} t JOIN tmpCharts c ON c.songId = t.songId;`,
      `INSERT INTO ${table} (${columns.join(",")}) SELECT ${columns.map((c) => `t.${c}`).join(",")} FROM ${from} t JOIN tmpCharts c ON c.songId = t.songId;`,
    ];
  };
  return [
    `-- 譜面の要素（@bpim/chart-detect DETECT_VERSION ${DETECT_VERSION}、${charts.length} 譜面）。先に chartFeatures の表を作っておく`,
    "SET NAMES utf8mb4;",
    "CREATE TEMPORARY TABLE tmpCharts AS SELECT songId, title, difficulty FROM allSongs LIMIT 0;",
    "CREATE TEMPORARY TABLE tmpElements LIKE chartElements;",
    "CREATE TEMPORARY TABLE tmpFeatures LIKE chartFeatures;",
    ...insert("tmpCharts", charts),
    ...insert("tmpElements", elements),
    ...insert("tmpFeatures", features),
    "-- 楽曲マスタと合わないので入れない譜面",
    `SELECT c.* FROM tmpCharts c LEFT JOIN allSongs a ON ${SAME_CHART} WHERE a.songId IS NULL;`,
    `DELETE c FROM tmpCharts c LEFT JOIN allSongs a ON ${SAME_CHART} WHERE a.songId IS NULL;`,
    "START TRANSACTION;",
    ...move("chartElements", "tmpElements", elements),
    ...move("chartFeatures", "tmpFeatures", features),
    "COMMIT;",
    "SELECT detectVersion, COUNT(DISTINCT songId) AS charts FROM chartElements GROUP BY detectVersion;",
    "",
  ].join("\n");
}

async function main() {
  await localDb();
  const { PRACTICE_LEVELS } = await import("@/constants/iidx/practice");
  const { allSongsRepo } = await import("@/lib/db/domains/allSongs");
  const { toChartElementRows } = await import("@/lib/db/domains/chartElements");
  const { analyzeSong } = await import("@/lib/cron/chartElements/analyze");
  const { createPageLoader } = await import("@/lib/cron/chartElements/pages");

  const songs = (await allSongsRepo.getAllLevelMaster()).filter((s) => (PRACTICE_LEVELS as readonly number[]).includes(s.difficultyLevel));
  const load = createPageLoader(0, 0);
  const charts: Row[] = [];
  const elements: Row[] = [];
  const features: Row[] = [];
  for (const song of songs) {
    const { songId, title, difficulty } = song;
    const result = await analyzeSong(song, load).catch((e: unknown) => ({ reason: e instanceof Error ? e.message : String(e) }));
    if ("reason" in result) {
      console.log(`解析できない ${songId} ${title} [${difficulty}]: ${result.reason}`);
      continue;
    }
    charts.push({ songId, title, difficulty });
    elements.push(...toChartElementRows(songId, result.summary, DETECT_VERSION));
    features.push({ songId, ...result.features, detectVersion: DETECT_VERSION });
  }
  const out = process.argv[2] ?? path.join(".cache", `chart-elements-v${DETECT_VERSION}.sql`);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, toSql(charts, elements, features));
  console.log(`${charts.length}/${songs.length} 譜面（要素 ${elements.length} 行）を ${out} に書いた`);
  process.exit(0);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
