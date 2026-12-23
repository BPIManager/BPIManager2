import type { IIDXVersion } from "@/types/iidx/version";
import dayjs, { resolveAsOfTime } from "@/lib/dayjs";
import { BpiCalculator } from "@/lib/bpi";
import { computeTotalBpiOf } from "@/lib/bpi/canonicalTotalBpi";
import { scoreDetailRepo } from "@/lib/db/domains/scores/detail";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { usersRepo } from "@/lib/db/domains/users";
import { userStatusLogsReadRepo } from "@/lib/db/domains/userStatusLogs/read";
import { getUserAreaRank } from "@/lib/arena/prefectureRankings";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { ok } from "@/middlewares/api/apiResult";
import type { HandlerResult } from "@/types/api";
import { inScope, isRecordedScope, type TotalBpiQuery } from "./_shared";
import { getTotalBpiHistory } from "./totalBPIhistory";

/** 記録のない範囲の、その時点までの過去最高。推移のグラフと同じ値になるよう、推移の計算から取る */
async function findBestFromHistory(
  q: TotalBpiQuery,
  scope: { levels: number[]; difficulties: string[] },
  targetTime: Date,
): Promise<number | null> {
  const targetDate = dayjs(targetTime).tz().format("YYYY-MM-DD");
  const history = await getTotalBpiHistory({ userId: q.userId, version: q.version, ...scope }, "day");
  return history.findLast((day) => day.date <= targetDate)?.totalBpi ?? null;
}

export async function handleStatsTotalBpi(
  q: TotalBpiQuery,
): Promise<HandlerResult<unknown>> {
  const targetTime = resolveAsOfTime(q.asOf);
  const scope =
    q.level.length === 0 && q.difficulty.length === 0
      ? { levels: [12], difficulties: [] }
      : { levels: q.level, difficulties: q.difficulty };
  const isRecorded = isRecordedScope(scope.levels, scope.difficulties);

  const [scores, songMaster, user, previousBest] = await Promise.all([
    scoreDetailRepo.getScoresWithDetails(q.userId, q.version, {
      targetTime,
      onlyLastPlayedInRange: { start: new Date(0), end: targetTime },
    }),
    songMasterRepo.getSongMasterWithDef(undefined, q.version as IIDXVersion),
    usersRepo.getIidxId(q.userId),
    // 未プレー曲の予測や再推定で、再計算した値が過去最高より低く出うるため、その時点までの過去最高を下限にする。
    // 記録があるのは☆12・全難易度だけなので、ほかの範囲ではスコアの履歴から求める
    isRecorded
      ? userStatusLogsReadRepo.findMaxTotalBpiAsOf(q.userId, q.version, targetTime)
      : findBestFromHistory(q, scope, targetTime),
  ]);

  const scopedMaster = songMaster.filter((s) => inScope(s, scope));
  const freshTotalBpi = computeTotalBpiOf(scores, scopedMaster);
  const totalBpi = BpiCalculator.ratchetTotalBpi(previousBest, freshTotalBpi);
  const estimatedRank = BpiCalculator.estimateRank(totalBpi);
  const areaRank =
    q.version === latestVersion ? getUserAreaRank(user?.iidxId ?? null) : null;

  return ok({
    totalBpi,
    estimatedRank,
    playedCount: scores.filter((s) => inScope(s, scope)).length,
    totalCount: scopedMaster.length,
    area: areaRank?.area ?? null,
    areaRank: areaRank?.areaRank ?? null,
    totalInArea: areaRank?.totalInArea ?? null,
  });
}
