import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { decodeSjis, type Chart } from "@bpim/textage";
import "dotenv/config";

export interface EvalSong {
  songId: number;
  title: string;
  difficulty: string;
  notes: number;
}

export interface EvalChart extends EvalSong {
  chart: Chart;
}

/** 保存済みの textage ページの置き場所（cron と同じ） */
const PAGES_DIR = process.env.TEXTAGE_CACHE_DIR ?? path.join(".cache", "textage");

/** 評価で使う DB。手元の DB だけを、読み取りにだけ使う */
export async function localDb() {
  if (process.env.DB_HOST !== "127.0.0.1" && process.env.DB_HOST !== "localhost") throw new Error("評価は手元の DB でだけ動かす");
  return (await import("@/lib/db")).db;
}

/** 保存済みの textage ページがあり、ノーツ数が楽曲マスタと合う譜面。textage へは取りに行かない */
export async function loadCharts(level: number, shard = 0, of = 1, only: (s: { title: string; difficulty: string | null }) => boolean = () => true): Promise<EvalChart[]> {
  const db = await localDb();
  const { parseSongChart } = await import("@/lib/tickets/songPatterns");
  const songs = await db
    .selectFrom("songs")
    .select(["songId", "title", "difficulty", "notes", "textage"])
    .where("difficultyLevel", "=", level as never)
    .where("deletedAt", "is", null)
    .orderBy("songId")
    .execute();
  const charts = await Promise.all(
    songs
      .filter((s, i) => i % of === shard && only(s))
      .map(async ({ songId, title, difficulty, notes, textage }) => {
        const page = textage && (await readFile(path.join(PAGES_DIR, textage.split("?")[0]!)).catch(() => null));
        if (!page) return [];
        const parsed = parseSongChart(decodeSjis(new Uint8Array(page).buffer), { difficulty: difficulty!, notes: Number(notes) });
        return parsed.ok ? [{ songId, title, difficulty: difficulty!, notes: Number(notes), chart: parsed.chart }] : [];
      }),
  );
  return charts.flat();
}

/** スコアを並べて読む数 */
const READ_SHARDS = 10;

/** 終わったバージョンのスコアで、値が変わらないので一度読んだら保存しておく。読み直すときはこのファイルを消す */
const scoresFile = (level: number) => path.join(".cache", "evals", `scores-33-${level}.json`);

/** 曲ごとの、[人の番号, EX スコア] の並び。人の番号は連番で、ユーザー ID は保存しない */
export async function readScores(songIds: number[], level: number): Promise<Record<number, [number, number][]>> {
  const saved = await readFile(scoresFile(level), "utf8").catch(() => null);
  if (saved) return JSON.parse(saved);
  const db = await localDb();
  const { sql } = await import("kysely");
  const chunks = Array.from({ length: READ_SHARDS }, (_, k) => songIds.filter((_, i) => i % READ_SHARDS === k));
  const rows = await Promise.all(
    chunks.map((ids) => sql<{ u: string; i: number; x: number }>`select userId u, songId i, max(exScore) x from scores where version = '33' and songId in (${sql.join(ids)}) group by userId, songId`.execute(db)),
  );
  const users = new Map<string, number>();
  const bySong: Record<number, [number, number][]> = {};
  for (const { u, i, x } of rows.flatMap((r) => r.rows)) {
    if (!users.has(u)) users.set(u, users.size);
    (bySong[i] ??= []).push([users.get(u)!, x]);
  }
  await mkdir(path.dirname(scoresFile(level)), { recursive: true });
  await writeFile(scoresFile(level), JSON.stringify(bySong));
  return bySong;
}
