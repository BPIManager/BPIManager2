import type { IIDXVersion } from "@/types/iidx/version";
import { createHash } from "node:crypto";
import type { NextApiRequest } from "next";
import dayjs from "@/lib/dayjs";
import { BpiCalculator } from "@/lib/bpi";
import { statsSongTablesRepo } from "@/lib/db/aggregates/stats/songTables";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { userStatusLogsReadRepo } from "@/lib/db/domains/userStatusLogs/read";
import { ok } from "@/middlewares/api/apiResult";
import { MemoryCache } from "@/lib/cache/memoryCache";
import { createEventLoopYielder } from "@/utils/common/eventLoop";
import { groupByOf, inScope, isRecordedScope, DIFFICULTY_LABELS } from "./_shared";
import type { StatsQuery } from "@/types/stats/query";
import type { HandlerResult } from "@/types/api";
import type { IBpiScoreObservation } from "@/types/songs/bpi";
import type { StatsGroupBy } from "@/types/stats/bpiBoxStats";

// 曲単位の厳密な内訳(rawTotalBpiAfter等)を計算する対象を直近この件数に絞り、履歴が長いユーザーでの計算量爆発を防ぐ
const DETAIL_WINDOW_SIZE = 300;

type ScoreHistory = Awaited<ReturnType<typeof statsSongTablesRepo.getScoreHistory>>;
type SongMasterWithDef = Awaited<ReturnType<typeof songMasterRepo.getSongMasterWithDef>>;
type RecordedTotalBpiLogs = Awaited<ReturnType<typeof userStatusLogsReadRepo.getTotalBpiLogsInRange>>;
type TotalBpiHistory = Awaited<ReturnType<typeof buildTotalBpiHistory>>;

// 計算は数秒かかるため、入力の指紋が同じなら前回の結果を返し、計算中の同じ入力は1本の計算を共有する
const historyCache = new MemoryCache<string, { fingerprint: string; body: TotalBpiHistory }>(200);
const inFlight = new Map<string, Promise<TotalBpiHistory>>();

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** JST（夏時間のない UTC+9 固定）での日の通し番号。dayjs の tz 変換はログ1件ごとに呼ぶと数百 ms かかるため数値で求める */
const jstDayOf = (date: Date | string): number =>
  Math.floor((new Date(date).getTime() + JST_OFFSET_MS) / DAY_MS);
const jstDateStrOfDay = (day: number): string =>
  new Date(day * DAY_MS).toISOString().slice(0, 10);

/** 結果を決める入力（スコア履歴・楽曲定義・記録済み総合BPI）の指紋。行の上書き更新も拾うよう中身から作る */
function fingerprintOf(
  fullLogs: ScoreHistory,
  fullMaster: SongMasterWithDef,
  recordedLogs: RecordedTotalBpiLogs,
): string {
  const hash = createHash("sha1");
  for (const l of fullLogs) {
    hash.update(
      `${l.logId}|${l.songId}|${l.exScore}|${l.bpi}|${new Date(l.lastPlayed as Date | string).getTime()}|${l.batchId}|${l.title}|${l.notes}|${l.difficulty}|${l.difficultyLevel}\n`,
    );
  }
  hash.update("#");
  for (const s of fullMaster) {
    hash.update(`${s.songId}|${s.defId}|${s.notes}|${s.difficulty}|${s.difficultyLevel}\n`);
  }
  hash.update("#");
  for (const r of recordedLogs) hash.update(`${r.createdAt.getTime()}|${r.totalBpi}\n`);
  return hash.digest("hex");
}

export async function handleStatsTotalBpiHistory(
  q: StatsQuery,
  req: NextApiRequest,
): Promise<HandlerResult<unknown>> {
  const groupBy = groupByOf(req);
  const [fullLogs, fullMaster, recordedLogs] = await Promise.all([
    statsSongTablesRepo.getScoreHistory(q.userId, q.version, [], []),
    songMasterRepo.getSongMasterWithDef(undefined, q.version as IIDXVersion),
    // 記録は☆12・全難易度の値なので、ほかの絞り込みでは使わない
    isRecordedScope(q.levels, q.difficulties)
      ? userStatusLogsReadRepo.getTotalBpiLogsInRange(
          q.userId,
          q.version,
          new Date(0),
          new Date(),
        )
      : [],
  ]);

  const cacheKey = [q.userId, q.version, [...q.levels].sort().join(","), [...q.difficulties].sort().join(","), groupBy].join("|");
  const fingerprint = fingerprintOf(fullLogs, fullMaster, recordedLogs);
  const cached = historyCache.get(cacheKey);
  if (cached?.fingerprint === fingerprint) return ok(cached.body);

  const flightKey = `${cacheKey}|${fingerprint}`;
  let pending = inFlight.get(flightKey);
  if (!pending) {
    pending = buildTotalBpiHistory(q, groupBy, fullLogs, fullMaster, recordedLogs).finally(
      () => inFlight.delete(flightKey),
    );
    inFlight.set(flightKey, pending);
  }
  const body = await pending;
  historyCache.set(cacheKey, { fingerprint, body });
  return ok(body);
}

async function buildTotalBpiHistory(
  q: StatsQuery,
  groupBy: StatsGroupBy,
  fullLogs: ScoreHistory,
  fullMaster: SongMasterWithDef,
  recordedLogs: RecordedTotalBpiLogs,
) {
  const yieldToOthers = createEventLoopYielder();
  // 過去最高を下回らないようにするのは、総合BPIとして記録している範囲だけ。ほかの絞り込みでは都度計算した値をそのまま出す
  const isRecorded = isRecordedScope(q.levels, q.difficulties);
  const advance = (best: number | null, fresh: number) =>
    BpiCalculator.ratchetTotalBpi(isRecorded ? best : null, fresh);
  const scopedMaster = fullMaster.filter((s) => inScope(s, q));
  const scopedSongIds = new Set(scopedMaster.map((s) => s.songId));
  const scopedLogs = fullLogs.filter(
    (log) => log.songId != null && scopedSongIds.has(log.songId),
  );
  if (scopedLogs.length === 0) return [];

  const toJSTDateStr = (date: Date | string): string =>
    jstDateStrOfDay(jstDayOf(date));

  const scopedLogsByDate: Record<string, typeof scopedLogs> = {};
  scopedLogs.forEach((log) => {
    if (!log.songId || !log.lastPlayed) return;
    const date = toJSTDateStr(log.lastPlayed);
    if (!scopedLogsByDate[date]) scopedLogsByDate[date] = [];
    scopedLogsByDate[date].push(log);
  });

  const songNotesById = new Map(fullMaster.map((s) => [s.songId, s.notes]));
  const trend = [];
  // 表示用の差分レポートはscopedLogsのみ対象。observations(潜在スキル推定)側とは別管理
  const reportBpisBySong = new Map<number, number>();
  const reportExScoresBySong = new Map<number, number>();
  const startDate = dayjs(scopedLogs[0].lastPlayed).tz().startOf("day");
  // プレイと無関係に userStatusLogs へ記録が追加される（プロフィール編集等）ため、最終プレイ日より後の記録日があれば endDate を延長する。
  let endDate = dayjs(scopedLogs[scopedLogs.length - 1].lastPlayed)
    .tz()
    .startOf("day");
  const startDay = jstDayOf(scopedLogs[0].lastPlayed as Date | string);
  const endDay = jstDayOf(scopedLogs[scopedLogs.length - 1].lastPlayed as Date | string);

  // observations(スコープ外含む全体)はstartDateより前に反映済みの状態から始める
  const latestExScoresBySong = new Map<number, number>();
  fullLogs.forEach((log) => {
    if (!log.songId || !log.lastPlayed) return;
    if (jstDayOf(log.lastPlayed) < startDay) {
      latestExScoresBySong.set(log.songId, log.exScore);
    }
  });

  const logsInRange = fullLogs.filter((log) => {
    if (!log.songId || !log.lastPlayed) return false;
    const day = jstDayOf(log.lastPlayed);
    return day >= startDay && day <= endDay;
  });

  // Pass 1: バッチ単位で全期間を安く計算する(日単位だと同日内の境界が拾えずPass2の起点がズレる)
  const stepGroups = new Map<string, typeof logsInRange>();
  logsInRange.forEach((log, index) => {
    const stepKey = log.batchId ? `batch:${log.batchId}` : `row:${index}`;
    if (!stepGroups.has(stepKey)) stepGroups.set(stepKey, []);
    stepGroups.get(stepKey)!.push(log);
  });
  // logsInRangeはlastPlayed昇順・Mapは初出順保持なので、この反復順がそのまま時系列順になる
  const sortedStepKeys = Array.from(stepGroups.keys());

  let bestTotalBpiSoFar: number | null = null;
  const dayTotalBpi = new Map<string, number>();
  const dayRawTotalBpi = new Map<string, number>();
  const dayLatentSkill = new Map<string, number | null>();
  // ステップごとの結果を保持し、Pass2の起点を正確にシークするのに使う
  const stepResults: {
    rawAfter: number;
    bestAfter: number;
    latentSkillAfter: number | null;
    scopedCount: number;
  }[] = [];
  for (const stepKey of sortedStepKeys) {
    const stepLogs = stepGroups.get(stepKey)!;

    // バッチが複数日分のプレイをまとめて含む場合、最終値を先頭ログの日付に丸めると未記録の日に伸びが先行するため、日付が変わるごとに段階的に反映する。
     // Pass2 のシーク（stepResults）はバッチ単位のまま。
    let idx = 0;
    let freshTotalBpi = 0;
    let latentSkill: number | null = null;
    while (idx < stepLogs.length) {
      await yieldToOthers();
      const subDateStr = toJSTDateStr(stepLogs[idx].lastPlayed as Date | string);
      while (
        idx < stepLogs.length &&
        toJSTDateStr(stepLogs[idx].lastPlayed as Date | string) === subDateStr
      ) {
        const log = stepLogs[idx];
        if (log.songId != null) latestExScoresBySong.set(log.songId, log.exScore);
        idx++;
      }
      const observations: IBpiScoreObservation[] = Array.from(
        latestExScoresBySong.entries(),
      ).map(([songId, exScore]) => ({
        songId,
        notes: songNotesById.get(songId) ?? 0,
        exScore,
      }));
      freshTotalBpi = BpiCalculator.calculateTotalBPI(observations, scopedMaster);
      latentSkill = BpiCalculator.estimateLatentSkill(observations, scopedMaster);
      bestTotalBpiSoFar = advance(bestTotalBpiSoFar, freshTotalBpi);
      dayTotalBpi.set(subDateStr, bestTotalBpiSoFar);
      dayRawTotalBpi.set(subDateStr, freshTotalBpi);
      dayLatentSkill.set(subDateStr, latentSkill);
    }

    const scopedCount = stepLogs.filter(
      (log) => log.songId != null && scopedSongIds.has(log.songId),
    ).length;
    stepResults.push({
      rawAfter: freshTotalBpi,
      // stepLogsは必ず1件以上あるため、while内で最低1回はratchetTotalBpiが
      // 実行されbestTotalBpiSoFarはnumberになっている
      bestAfter: bestTotalBpiSoFar as number,
      latentSkillAfter: latentSkill,
      scopedCount,
    });
  }

  // 再推定で同じ時点の再計算値が記録済みより低く出うるため（monthly-review の buildBpiTimeline と同じ理由）、記録済みの値を日付ごとの下限として合流させる。
  const recordedFloorByDate = new Map<string, number>();
  for (const log of recordedLogs) {
    const dateStr = toJSTDateStr(log.createdAt);
    const recordedDay = dayjs.tz(dateStr);
    if (recordedDay.isAfter(endDate)) endDate = recordedDay;
    const existing = recordedFloorByDate.get(dateStr);
    if (existing === undefined || log.totalBpi > existing) {
      recordedFloorByDate.set(dateStr, log.totalBpi);
    }
  }

  // Pass 2: 曲単位の内訳。末尾からスコープ内プレイ数を積み上げ、ステップ境界でウィンドウを区切る
  let accumulatedScopedCount = 0;
  let windowStartStepIdx = stepResults.length;
  for (let i = stepResults.length - 1; i >= 0; i--) {
    accumulatedScopedCount += stepResults[i].scopedCount;
    windowStartStepIdx = i;
    if (accumulatedScopedCount >= DETAIL_WINDOW_SIZE) break;
  }
  // 起点が先頭ステップ=実質的な初回プレイなので、そこだけ比較対象がなく差分を出さない
  const windowCoversFullHistory = windowStartStepIdx === 0;

  const rowResultByLogId = new Map<
    number,
    {
      rawAfter: number;
      rawDelta: number | null;
      bestAfter: number;
      bestDelta: number | null;
      latentSkillAfter: number | null;
      latentSkillDelta: number | null;
    }
  >();

  if (windowStartStepIdx < stepResults.length) {
    const windowStartLog = stepGroups.get(sortedStepKeys[windowStartStepIdx])![0];
    const windowStartMs = new Date(windowStartLog.lastPlayed as Date | string).getTime();

    const seededExScoresBySong = new Map<number, number>();
    fullLogs.forEach((log) => {
      if (!log.songId || !log.lastPlayed) return;
      if (new Date(log.lastPlayed).getTime() < windowStartMs) {
        seededExScoresBySong.set(log.songId, log.exScore);
      }
    });

    const seedStep = stepResults[windowStartStepIdx - 1];
    let prevRawTotalBpi =
      seedStep?.rawAfter ??
      BpiCalculator.calculateTotalBPI(
        Array.from(seededExScoresBySong.entries()).map(
          ([songId, exScore]) => ({
            songId,
            notes: songNotesById.get(songId) ?? 0,
            exScore,
          }),
        ),
        scopedMaster,
      );
    let prevBestTotalBpi: number | null = seedStep?.bestAfter ?? null;
    let prevLatentSkill: number | null = seedStep?.latentSkillAfter ?? null;

    const windowLogsInOrder = sortedStepKeys
      .slice(windowStartStepIdx)
      .flatMap((key) => stepGroups.get(key)!);
    let isFirstScopedRowInWindow = true;
    for (const log of windowLogsInOrder) {
      await yieldToOthers();
      if (log.songId != null) seededExScoresBySong.set(log.songId, log.exScore);
      const observations: IBpiScoreObservation[] = Array.from(
        seededExScoresBySong.entries(),
      ).map(([songId, exScore]) => ({
        songId,
        notes: songNotesById.get(songId) ?? 0,
        exScore,
      }));
      const freshTotalBpi = BpiCalculator.calculateTotalBPI(
        observations,
        scopedMaster,
      );
      const latentSkill = BpiCalculator.estimateLatentSkill(
        observations,
        scopedMaster,
      );
      const newBestTotalBpi = advance(prevBestTotalBpi, freshTotalBpi);

      if (log.songId != null && scopedSongIds.has(log.songId)) {
        const noBaseline = windowCoversFullHistory && isFirstScopedRowInWindow;
        rowResultByLogId.set(log.logId, {
          rawAfter: freshTotalBpi,
          rawDelta: noBaseline ? null : freshTotalBpi - prevRawTotalBpi,
          bestAfter: newBestTotalBpi,
          bestDelta:
            noBaseline || prevBestTotalBpi === null
              ? null
              : newBestTotalBpi - prevBestTotalBpi,
          latentSkillAfter: latentSkill,
          latentSkillDelta:
            noBaseline || prevLatentSkill === null || latentSkill === null
              ? null
              : latentSkill - prevLatentSkill,
        });
        isFirstScopedRowInWindow = false;
      }
      prevRawTotalBpi = freshTotalBpi;
      prevBestTotalBpi = newBestTotalBpi;
      prevLatentSkill = latentSkill;
    }
  }

  let lastKnownTotalBpi: number | null = null;
  let lastKnownRawTotalBpi: number | null = null;
  let lastKnownLatentSkill: number | null = null;
  let recordedFloorSoFar: number | null = null;
  for (let d = startDate; !d.isAfter(endDate); d = d.add(1, "day")) {
    const dateStr = d.format("YYYY-MM-DD");
    const updatedOnThisDay = scopedLogsByDate[dateStr] || [];
    const updatedSongs = updatedOnThisDay
      .filter((s) => s.songId != null)
      .map((s) => {
        const songId = s.songId as number;
        const suffix = DIFFICULTY_LABELS[s.difficulty as string] || "";
        const prevExScore = reportExScoresBySong.get(songId) ?? null;
        const prevBpi = reportBpisBySong.get(songId) ?? null;
        const newBpi = s.bpi ?? -15;
        reportBpisBySong.set(songId, newBpi);
        reportExScoresBySong.set(songId, s.exScore);
        const rowResult = rowResultByLogId.get(s.logId);
        return {
          title: `${s.title}${suffix}`,
          prevExScore,
          newExScore: s.exScore,
          prevBpi,
          newBpi,
          rawTotalBpiAfter: rowResult?.rawAfter,
          rawTotalBpiDelta: rowResult?.rawDelta,
          totalBpiAfter: rowResult?.bestAfter,
          totalBpiDelta: rowResult?.bestDelta,
          latentSkillAfter: rowResult?.latentSkillAfter,
          latentSkillDelta: rowResult?.latentSkillDelta,
        };
      });
    if (dayTotalBpi.has(dateStr)) lastKnownTotalBpi = dayTotalBpi.get(dateStr)!;
    if (dayRawTotalBpi.has(dateStr))
      lastKnownRawTotalBpi = dayRawTotalBpi.get(dateStr)!;
    if (dayLatentSkill.has(dateStr))
      lastKnownLatentSkill = dayLatentSkill.get(dateStr)!;
    const recordedFloorToday = recordedFloorByDate.get(dateStr);
    if (
      recordedFloorToday !== undefined &&
      (recordedFloorSoFar === null || recordedFloorToday > recordedFloorSoFar)
    ) {
      recordedFloorSoFar = recordedFloorToday;
    }
    const flooredTotalBpi =
      recordedFloorSoFar === null
        ? lastKnownTotalBpi
        : lastKnownTotalBpi === null
          ? recordedFloorSoFar
          : Math.max(lastKnownTotalBpi, recordedFloorSoFar);
    trend.push({
      date: dateStr,
      totalBpi: flooredTotalBpi as number,
      rawTotalBpi: lastKnownRawTotalBpi as number,
      latentSkill: lastKnownLatentSkill,
      count: reportBpisBySong.size,
      updatedSongs,
    });
  }

  if (groupBy === "day") return trend;

  const grouped = new Map<string, (typeof trend)[number]>();
  for (const item of trend) {
    const d = dayjs(item.date);
    let key: string;
    if (groupBy === "month") {
      key = d.format("YYYY-MM");
    } else {
      const dow = d.day();
      const offset = dow === 0 ? -6 : 1 - dow;
      key = d.add(offset, "day").format("YYYY-MM-DD");
    }
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, {
        date: key,
        totalBpi: item.totalBpi,
        rawTotalBpi: item.rawTotalBpi,
        latentSkill: item.latentSkill,
        count: item.count,
        updatedSongs: [...item.updatedSongs],
      });
    } else {
      existing.totalBpi = item.totalBpi;
      existing.rawTotalBpi = item.rawTotalBpi;
      existing.latentSkill = item.latentSkill;
      existing.count = item.count;
      existing.updatedSongs.push(...item.updatedSongs);
    }
  }
  return Array.from(grouped.values());
}
