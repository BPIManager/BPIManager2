/**
 * chart-detect の強さの基準を作り直すときの入力（INFINITAS 限定を除く ☆12 の全譜面）を書き出す。譜面は textage のデータなので、git に入れない。
 *
 * Usage:
 *   pnpm exec tsx tools/evals/exportCharts.ts .cache/evals/charts-12.json
 *   （chart-detect で）pnpm build-baseline <書き出したファイル>
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { decodeSjis } from "@bpim/textage";
import { localDb } from "./local";

const LEVEL = 12;

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error("書き出し先を指定してください");
  const db = await localDb();
  const { parseSongChart } = await import("@/lib/tickets/songPatterns");
  const { textagePagePath } = await import("@/utils/songs/links");
  const songs = await db
    .selectFrom("allSongs")
    .select(["difficulty", "notes", "textage"])
    .where("difficultyLevel", "=", LEVEL)
    .where("isInfinitasOnly", "=", 0)
    .execute();
  const charts = await Promise.all(
    songs.map(async (s) => {
      const page = textagePagePath(s.textage);
      const html = page && (await readFile(path.join(".cache", "textage", page)).catch(() => null));
      const parsed = html && parseSongChart(decodeSjis(new Uint8Array(html).buffer), { difficulty: s.difficulty, notes: Number(s.notes) });
      if (!parsed || !parsed.ok || parsed.chart.notes.some((n) => !Number.isFinite(n.ms))) return [];
      const { notes, holds, measureLens, measureMs, tempo } = parsed.chart;
      return [{ notes, holds, measureLens, measureMs, tempo }];
    }),
  );
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(charts.flat()));
  console.log(`${charts.flat().length}/${songs.length} 譜面`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
