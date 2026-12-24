import type { NextApiRequest } from "next";
import { bpiOptimizerAggregateRepo } from "@/lib/db/aggregates/bpiOptimizer";
import { userStatusLogsReadRepo } from "@/lib/db/domains/userStatusLogs/read";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { topElementMap } from "@/constants/iidx/radars/topElements";
import { BpiCalculator } from "@/lib/bpi";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import { toErrorMessage, targetOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { customGoalPreviewBodySchema } from "@/schemas/optimizeMemo/customPreview";
import { GOAL_SONG_LEVELS, TOTAL_BPI_LEVEL } from "./_shared";
import type {
  IBpiBasicSongData,
  IBpiScoreObservation,
} from "@/types/songs/bpi";
import type {
  OptimizationResult,
  OptimizationStep,
} from "@/types/bpi-optimizer";

/**
 * ユーザーが選んだ曲＋目標EXスコアから、アルゴリズム生成プランと同じ OptimizationResult 形状の結果を計算する。
 * 返り値はそのまま optimizeMemo への保存（kind: custom）に使える。
 */
export async function handleCustomGoalPreview(
  req: NextApiRequest,
  access: { viewerId?: string },
): Promise<HandleOutcome<OptimizationResult>> {
  const userId = targetOf(req);
  const viewerId = access.viewerId ?? null;
  const parsed = customGoalPreviewBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, customGoalPreviewBodySchema),
      targetUserId: userId,
      viewerId,
    };
  }

  try {
    const [rawRows, previousBestTotalBpi] = await Promise.all([
      bpiOptimizerAggregateRepo.getAllSongsWithUserScores(
        userId,
        latestVersion,
        GOAL_SONG_LEVELS,
      ),
      userStatusLogsReadRepo.findMaxTotalBpi(userId, latestVersion),
    ]);
    const rowBySongId = new Map(rawRows.map((r) => [r.songId, r]));

    // 存在しない曲（曲データ削除・データセット取得後に削除された等）は
    // リクエスト全体を失敗させず、その曲だけ無視して残りを処理する
    const validTargets = parsed.data.targets.filter((target) =>
      rowBySongId.has(target.songId),
    );

    // 総合 BPI は ☆12 だけで決まる。☆11 の曲は目標に入れられるが、総合 BPI には効かない
    const allSongs: (IBpiBasicSongData & { songId: number })[] = rawRows
      .filter((r) => r.difficultyLevel === TOTAL_BPI_LEVEL)
      .map((r) => ({
        songId: r.songId,
        notes: r.notes,
        kaidenAvg: r.kaidenAvg != null ? Number(r.kaidenAvg) : null,
        wrScore: r.wrScore != null ? Number(r.wrScore) : null,
        coef: r.coef != null ? Number(r.coef) : null,
        mu: r.mu != null ? Number(r.mu) : null,
        sigma: r.sigma != null ? Number(r.sigma) : null,
        residualVar: r.residualVar != null ? Number(r.residualVar) : null,
      }));

    const observationsBefore: IBpiScoreObservation[] = rawRows
      .filter((r) => r.exScore != null && r.difficultyLevel === TOTAL_BPI_LEVEL)
      .map((r) => ({
        songId: r.songId,
        notes: r.notes,
        exScore: Number(r.exScore),
      }));

    const currentTotalBpi = BpiCalculator.ratchetTotalBpi(
      previousBestTotalBpi,
      BpiCalculator.calculateTotalBPI(observationsBefore, allSongs),
    );

    const workingScores = new Map<number, number>(
      observationsBefore.map((o) => [o.songId, o.exScore]),
    );
    let cumulativeBpi = currentTotalBpi;

    const steps: OptimizationStep[] = validTargets.map((target, index) => {
      const row = rowBySongId.get(target.songId)!;
      const song: IBpiBasicSongData = {
        notes: row.notes,
        kaidenAvg: row.kaidenAvg != null ? Number(row.kaidenAvg) : null,
        wrScore: row.wrScore != null ? Number(row.wrScore) : null,
        coef: row.coef != null ? Number(row.coef) : null,
        mu: row.mu != null ? Number(row.mu) : null,
        sigma: row.sigma != null ? Number(row.sigma) : null,
        residualVar: row.residualVar != null ? Number(row.residualVar) : null,
      };
      const fromExScore = row.exScore != null ? Number(row.exScore) : null;
      const fromBpi =
        fromExScore != null
          ? (BpiCalculator.calc(fromExScore, song) ?? -15)
          : -15;
      const toBpi = BpiCalculator.calc(target.toExScore, song) ?? -15;

      const countsToTotal = row.difficultyLevel === TOTAL_BPI_LEVEL;
      if (countsToTotal) workingScores.set(target.songId, target.toExScore);
      const observationsSoFar: IBpiScoreObservation[] = allSongs
        .filter((s) => workingScores.has(s.songId))
        .map((s) => ({
          songId: s.songId,
          notes: s.notes,
          exScore: workingScores.get(s.songId)!,
        }));
      const newCumulativeBpi = countsToTotal
        ? BpiCalculator.ratchetTotalBpi(
            cumulativeBpi,
            BpiCalculator.calculateTotalBPI(observationsSoFar, allSongs),
          )
        : cumulativeBpi;
      const bpiGain = newCumulativeBpi - cumulativeBpi;
      cumulativeBpi = newCumulativeBpi;

      return {
        rank: index + 1,
        songId: target.songId,
        title: row.title,
        difficulty: row.difficulty,
        difficultyLevel: row.difficultyLevel,
        notes: row.notes,
        fromBpi,
        toBpi,
        fromExScore,
        toExScore: target.toExScore,
        exScoreGap: target.toExScore - (fromExScore ?? 0),
        bpiGain,
        cumulativeTotalBpi: cumulativeBpi,
        isUnplayed: fromExScore == null,
        radarCategory:
          topElementMap.get(`${row.title}___${row.difficulty}`) ?? null,
        isRadarStrength: false,
      };
    });

    const targetTotalBpi = cumulativeBpi;

    const result: OptimizationResult = {
      steps,
      currentTotalBpi,
      targetTotalBpi,
      achievable: true,
      alreadyAchieved: targetTotalBpi <= currentTotalBpi,
      totalSongCount: allSongs.length,
    };

    return { result: ok(result), targetUserId: userId, viewerId };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: userId,
      viewerId,
    };
  }
}
