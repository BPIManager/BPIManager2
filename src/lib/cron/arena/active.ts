import fs from "fs/promises";
import path from "path";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import type { IIDXVersion } from "@/types/iidx/version";
import { fetchCubeRanking, getUrls, normalizeId, type EagateCubePlayer } from "@/lib/cron/arena/eagate";
import { getArenaEventPeriod } from "@/lib/cron/arena/metadata";
import { getActiveBackupFile, getActiveFile } from "@/lib/cron/arena/snapshot";

/** 直近何分以内にプレーした人を「アクティブ」とみなすか（開催中の cron 間隔と同じ） */
export const ACTIVE_WINDOW_MS = 30 * 60 * 1000;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * キューブランキングの `update_date`（"MM/DD HH:mm"、JST・年なし）を Date にする。
 * 開催回は年をまたぐので、開始月より前の月は翌年として扱う。
 * @param seasonStart 開催回の開始日時
 */
export function parseCubeUpdateDate(value: string, seasonStart: Date): Date | null {
  const m = value.match(/^(\d{2})\/(\d{2}) (\d{2}):(\d{2})$/);
  if (!m) return null;
  const [month, day, hour, minute] = m.slice(1).map(Number);
  const startJst = new Date(seasonStart.getTime() + JST_OFFSET_MS);
  const year =
    month < startJst.getUTCMonth() + 1
      ? startJst.getUTCFullYear() + 1
      : startJst.getUTCFullYear();
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - JST_OFFSET_MS);
}

/**
 * `update_date` が [windowStart, now] に入る人を SP アリーナクラス（A1〜A5）別に数える。
 * キューブは SP・DP 合算なので、SP クラスランキングに載っていない人（DP のみ等）は数えない。
 * @param spClassById 正規化した IIDX ID → SP アリーナクラス（大文字）
 */
export function countActiveByClass(
  cube: EagateCubePlayer[],
  spClassById: Map<string, string>,
  seasonStart: Date,
  windowStart: Date,
  now: Date,
): Record<string, number> {
  const aRanks: readonly string[] = A_RANKS;
  const byClass: Record<string, number> = {};
  for (const p of cube) {
    const cls = spClassById.get(normalizeId(p.id));
    if (!cls || !aRanks.includes(cls)) continue;
    const t = parseCubeUpdateDate(p.update_date, seasonStart);
    if (!t || t < windowStart || t > now) continue;
    byClass[cls] = (byClass[cls] ?? 0) + 1;
  }
  return byClass;
}

/**
 * 開催中なら直近のアクティブプレイヤー数を active.json に書き出す。開催外は何もしない。
 * @param spClassById 正規化した IIDX ID → SP アリーナクラス（大文字）
 */
export async function writeActivePlayers(
  version: IIDXVersion,
  spClassById: Map<string, string>,
  cookie: string,
  now: Date,
): Promise<void> {
  if (version !== latestVersion) return;
  const period = await getArenaEventPeriod();
  if (!period || now < period.start || now > period.end) return;

  const { cubeUrl, sessionUrl } = getUrls(version);
  const cube = await fetchCubeRanking(period.round, cookie, cubeUrl, sessionUrl);
  const windowStart = new Date(now.getTime() - ACTIVE_WINDOW_MS);
  const byClass = countActiveByClass(cube, spClassById, period.start, windowStart, now);

  // prevFetchedAt は集計窓の開始時刻（クライアントは「直近30分」の表示判定に使う）
  const payload = JSON.stringify({
    generatedAt: now.toISOString(),
    prevFetchedAt: windowStart.toISOString(),
    byClass,
  });

  // 集計結果の履歴を old/ に残す（失敗しても本処理は続けてよいベストエフォート）
  const backupFile = getActiveBackupFile(version, windowStart.toISOString(), now.toISOString());
  await fs.mkdir(path.dirname(backupFile), { recursive: true });
  await fs.writeFile(backupFile, payload).catch(() => {});
  await fs.writeFile(getActiveFile(version), payload);

  console.log(
    `[OfficialArena] Active (cube round ${period.round}): ${Object.values(byClass).reduce((a, b) => a + b, 0)} / ${cube.length} in cube ranking`,
  );
}
