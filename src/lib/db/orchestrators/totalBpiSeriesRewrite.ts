import { db } from "@/lib/db";
import { logBatchRepo } from "@/lib/db/domains/logs/batch";
import { userStatusLogsWriteRepo } from "@/lib/db/domains/userStatusLogs/write";

/**
 * 1ユーザー×バージョンの総合BPI系列（logs と userStatusLogs）を、再計算済みの値で 1 トランザクションで書き換える。
 *
 * @param series - 書き換えるバッチと総合BPI（ラチェット済み）
 */
export async function rewriteTotalBpiSeries(
  userId: string,
  series: { batchId: string; totalBpi: number }[],
) {
  if (series.length === 0) return;
  await db.transaction().execute(async (trx) => {
    for (const { batchId, totalBpi } of series) {
      await logBatchRepo.setTotalBpi(trx, userId, batchId, totalBpi);
      await userStatusLogsWriteRepo.setTotalBpiByBatch(trx, userId, batchId, totalBpi);
    }
  });
}
