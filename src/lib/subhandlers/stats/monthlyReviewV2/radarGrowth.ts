import { ok, err } from "@/middlewares/api/apiResult";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { buildRadarGrowth } from "@/lib/monthly-review/radar";
import { resolveMonthlyReviewPeriod, previousVersionOf } from "@/lib/subhandlers/stats/monthlyReviewV2/period";
import { computeOwnerBpiTimeline } from "@/lib/subhandlers/stats/monthlyReviewV2/timeline";
import { computeOwnerMonthlyScores, computeOwnerTopSongs } from "@/lib/subhandlers/stats/monthlyReviewV2/scores";
import { logRadarRepo } from "@/lib/db/domains/logs/radar";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import dayjs from "@/lib/dayjs";
import { RADAR_LEVEL } from "@/lib/radar/snapshot";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import type { IIDXVersion } from "@/types/iidx/version";
import type { HandlerResult } from "@/types/api";

export async function handleStatsMonthlyReviewRadarGrowth(q: {
  userId: string;
  version: string;
  month: string;
  compareVersion?: string;
}): Promise<HandlerResult<unknown>> {
  try {
    const { granularity, monthStart, monthEnd, useMonthBuckets } =
      resolveMonthlyReviewPeriod(q.month);
    // top-songsと同様、「全期間」モードでは期間開始前スコアとの比較が
    // 意味を持たないため前バージョン（既定、config UIから変更可）との比較に切り替える
    const compareVersion =
      granularity === "version"
        ? (q.compareVersion ?? previousVersionOf(q.version) ?? undefined)
        : undefined;

    const [{ latestInMonth }, bpiTimeline] = await Promise.all([
      computeOwnerMonthlyScores(q.userId, q.version, monthStart, monthEnd),
      computeOwnerBpiTimeline(
        q.userId,
        q.version,
        monthStart,
        monthEnd,
        useMonthBuckets,
        compareVersion,
      ),
    ]);
    const { topBpiSongs, topImprovedSongs } = await computeOwnerTopSongs(
      q.userId,
      q.version,
      monthStart,
      latestInMonth,
      compareVersion,
    );
    // 比較先バージョンにそのユーザーのデータが無い場合、伸び幅の代わりに
    // BPI降順の単純なランキングにフォールバックする
    const usingFallbackComparison = topImprovedSongs.length === 0 && topBpiSongs.length > 0;
    // 期間の前後までに保存済みのレーダー値を下限にし、ダッシュボードの値と食い違わないようにする
    const [floorStart, floorEnd, validPairs] = await Promise.all([
      logRadarRepo.getMaxPlayedBy(q.userId, q.version, dayjs.tz(monthStart).toDate(), false),
      logRadarRepo.getMaxPlayedBy(q.userId, q.version, dayjs.tz(monthEnd).endOf("day").toDate(), true),
      songMasterRepo.getFilteredTitleDifficultyPairs(q.version as IIDXVersion, [RADAR_LEVEL], [...IIDX_DIFFICULTIES]),
    ]);
    const validSongKeys = new Set(validPairs.map((r) => `${r.title}___${r.difficulty}`));
    const radarGrowth = buildRadarGrowth(
      topImprovedSongs,
      bpiTimeline.allL12SongMeta,
      bpiTimeline.ownerPreMonthExScoreMap,
      bpiTimeline.finalExScoreMap,
      topBpiSongs,
      bpiTimeline.ownerInMonthHistory,
      { floorStart, floorEnd, validSongKeys },
    );
    return ok({
      radarGrowth: radarGrowth.length > 0 ? radarGrowth : null,
      compareVersion: compareVersion ?? null,
      usingFallbackComparison,
    });
  } catch (error) {
    return err(500, toErrorMessage(error));
  }
}
