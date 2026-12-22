import { latestScoresRepo } from "@/lib/db/domains/scores/latest";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { logRadarRepo } from "@/lib/db/domains/logs/radar";
import { logBatchRepo } from "@/lib/db/domains/logs/batch";
import { rewriteTotalBpiSeries } from "@/lib/db/orchestrators/totalBpiSeriesRewrite";
import { BpiCalculator } from "@/lib/bpi";
import { computeCanonicalTotalBpi } from "@/lib/bpi/canonicalTotalBpi";
import type { IIDXVersion } from "@/types/iidx/version";

const sameBpi = (a: number, b: number) => Math.round(a * 100) === Math.round(b * 100);

/**
 * 1ユーザー×バージョンの全バッチを古い順にたどり、そのバージョンで有効な譜面を母数にした総合BPIを
 * 各バッチ時点のスコアから算出し直して、過去最高を下回らないようラチェットし直して書き込む。何度実行しても結果は同じ。
 *
 * @returns 書き換えたバッチ数
 */
export async function backfillUserVersionTotalBpi(
  userId: string,
  version: string,
  options: { dryRun?: boolean } = {},
): Promise<number> {
  const [batches, maxLogIds, master] = await Promise.all([
    logBatchRepo.listBatchTotals(userId, version),
    latestScoresRepo.getMaxLogIdByBatch(userId, version),
    songMasterRepo.getSongMasterWithDef(undefined, version as IIDXVersion),
  ]);
  const notesById = new Map(master.map((s) => [s.songId, s.notes]));

  let running: number | null = null;
  const changed: { batchId: string; totalBpi: number }[] = [];
  for (const batch of batches) {
    const untilLogId = maxLogIds.get(batch.batchId);
    // スコアを持たないバッチ（手動編集の削除後など）は保存済みの値を母数の違いだけ直せないため、直前の値を引き継ぐ
    let fresh: number;
    if (untilLogId === undefined) {
      if (running === null) continue;
      fresh = running;
    } else {
      const scores = await latestScoresRepo.getLatestScoresUntilLogId(userId, version, untilLogId);
      fresh = computeCanonicalTotalBpi(
        scores.map((s) => ({ songId: s.songId, notes: notesById.get(s.songId) ?? 0, exScore: s.exScore })),
        master,
      );
    }
    running = BpiCalculator.ratchetTotalBpi(running, fresh);
    if (!sameBpi(batch.totalBpi, running)) changed.push({ batchId: batch.batchId, totalBpi: running });
  }
  if (!options.dryRun) await rewriteTotalBpiSeries(userId, changed);
  return changed.length;
}

/**
 * 総合BPIの母数の定義を変えたとき（新曲追加・絞り込み変更）に、全ユーザー×バージョンの総合BPI系列を算出し直す。
 *
 * @param options.versions - 対象バージョン（省略時は全バージョン）
 */
export async function backfillTotalBpi(options: { versions?: string[]; dryRun?: boolean } = {}) {
  const targets = await logRadarRepo.listUserVersionsForBackfill({ versions: options.versions, all: true });
  let total = 0;
  let done = 0;
  for (const { userId, version } of targets) {
    try {
      total += await backfillUserVersionTotalBpi(userId, version, options);
    } catch (e) {
      console.error(`[TotalBpi] Failed for ${userId}/${version}:`, e);
    } finally {
      done++;
      if (done % 100 === 0 || done === targets.length) {
        console.log(`[TotalBpi] ${done}/${targets.length} (written ${total})`);
      }
    }
  }
  return { targets: targets.length, written: total };
}
