import type { UpdateLog } from "@/types/logs/batches";

/**
 * ある時点までの総合BPIの推移
 *
 * @param logs - 新しい順の更新ログ
 * @param until - この時刻より後の更新は含めない（ISO 8601）
 * @returns 古い順の点
 */
export const trailUntil = (logs: UpdateLog[], until: string | undefined) => {
  const end = until ? new Date(until).getTime() : Infinity;
  return logs
    .map((log) => ({
      time: new Date(log.createdAt).getTime(),
      bpi: log.totalBpi,
    }))
    .filter((p) => p.time <= end)
    .reverse();
};
