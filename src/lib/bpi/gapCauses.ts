import { BpiCalculator } from "@/lib/bpi";
import type {
  IBpiBasicSongData,
  IBpiScoreObservation,
} from "@/types/songs/bpi";

/** 表示（小数第2位）で差が 0.00 になるものは乖離とみなさない */
export const MIN_GAP = 0.005;

/** 1曲ごとに総合BPIを計算し直すので、調べる曲は単曲BPIの低い順にこの件数まで */
const MAX_CHECKED = 100;
const MAX_CAUSES = 5;

interface ScoreLog {
  songId: number | null;
  exScore: number;
  bpi: number | null;
}

/**
 * 推定値がベスト値を下回っている原因と想定される曲。
 * 1曲だけ基準の時点に戻して計算し直し、推定値が上がる曲を選ぶ。今のスコアで比べるので、その後の更新で解消した曲は入らない。
 *
 * @param before - 最後に乖離が無かった時点までのスコア（古い順）
 * @param after - それより後のスコア（古い順）
 * @param songs - 総合BPIの集計対象の楽曲
 * @param currentTotal - 今の推定値
 * @param beforeEach - 1曲計算する前に呼ぶ処理（イベントループを譲る等）
 * @returns 下げている幅（loss）の大きい順
 */
export async function findGapCauses<T extends ScoreLog>(
  before: T[],
  after: T[],
  songs: (IBpiBasicSongData & { songId: number })[],
  currentTotal: number,
  beforeEach?: () => Promise<void>,
): Promise<{ log: T; loss: number }[]> {
  const notesById = new Map(songs.map((s) => [s.songId, s.notes]));
  const latestOf = (logs: T[]) =>
    new Map(
      logs
        .filter((l) => l.songId !== null && notesById.has(l.songId))
        .map((l) => [l.songId as number, l]),
    );
  const base = latestOf(before);
  const changed = latestOf(after);
  const current = new Map([...base, ...changed]);

  const targets = [...changed]
    .filter(([songId, log]) => base.get(songId)?.exScore !== log.exScore)
    .sort(([, a], [, b]) => (a.bpi ?? -15) - (b.bpi ?? -15))
    .slice(0, MAX_CHECKED);

  const causes: { log: T; loss: number }[] = [];
  for (const [songId, log] of targets) {
    await beforeEach?.();
    const reverted = new Map(current);
    const old = base.get(songId);
    if (old) reverted.set(songId, old);
    else reverted.delete(songId);
    const observations: IBpiScoreObservation[] = [...reverted].map(
      ([id, l]) => ({
        songId: id,
        notes: notesById.get(id) ?? 0,
        exScore: l.exScore,
      }),
    );
    const loss =
      BpiCalculator.calculateTotalBPI(observations, songs) - currentTotal;
    if (loss >= MIN_GAP) causes.push({ log, loss });
  }
  return causes.sort((a, b) => b.loss - a.loss).slice(0, MAX_CAUSES);
}

/**
 * 原因の曲が見つからないときに出す、単曲BPIの低い曲。実力より低いスコアは潜在スキルの推定を下げるので、伸ばすと推定値が上がりやすい。
 *
 * @param logs - 集計対象のスコア（古い順）
 * @returns 曲ごとの今のスコアのうち、BPIの低い順
 */
export function lowestBpiLogs<T extends ScoreLog>(logs: T[]): (T & { bpi: number })[] {
  const current = new Map(logs.map((l) => [l.songId, l]));
  return [...current.values()]
    .filter((l): l is T & { bpi: number } => l.songId !== null && l.bpi !== null)
    .sort((a, b) => a.bpi - b.bpi)
    .slice(0, MAX_CAUSES);
}
