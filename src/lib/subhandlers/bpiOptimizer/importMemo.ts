import type { NextApiRequest } from "next";
import type { ImportedGoalTarget } from "@/types/songs/goal";
import { optimizeGoalsAggregateRepo } from "@/lib/db/aggregates/bpiOptimizer/goals";
import { bpiOptimizerAggregateRepo } from "@/lib/db/aggregates/bpiOptimizer";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { checkProfileAccess } from "@/middlewares/api/withApiOnProfile";
import { accessError, err, ok } from "@/middlewares/api/apiResult";
import { toErrorMessage, targetOf, type HandleOutcome } from "@/lib/subhandlers/shared";
import { GOAL_SONG_LEVELS } from "./_shared";


/**
 * 他ユーザーが共有した reportId の曲目（songId＋目標EXスコア）を、インポート先の視点で最新の曲データから引き直して返す。
 * 共有元の fromBpi 等はインポート先のプレイ状況と無関係なため使わず、songId と toExScore のみ引き継ぐ。
 */
export async function handleImportOptimizeMemo(
  req: NextApiRequest,
): Promise<HandleOutcome<{ targets: ImportedGoalTarget[] }>> {
  const userId = targetOf(req);
  const reportId =
    typeof req.query.reportId === "string" ? req.query.reportId : "";
  if (!reportId) {
    return {
      result: err(400, "reportId is required"),
      targetUserId: userId,
      viewerId: null,
    };
  }

  try {
    const memo = await optimizeGoalsAggregateRepo.getByReportId(reportId);
    if (!memo) {
      return {
        result: err(404, "Memo not found"),
        targetUserId: userId,
        viewerId: null,
      };
    }

    // 目標の持ち主の閲覧権が無い（非公開・閲覧権取り消し）閲覧者には曲目を渡さない
    const ownerAccess = await checkProfileAccess(req, memo.userId);
    const denied = accessError(ownerAccess);
    if (denied) {
      return {
        result: denied,
        targetUserId: userId,
        viewerId: ownerAccess.viewerId ?? null,
      };
    }

    const songRows = await bpiOptimizerAggregateRepo.getAllSongsWithUserScores(
      userId,
      latestVersion,
      GOAL_SONG_LEVELS,
    );
    const rowBySongId = new Map(songRows.map((r) => [r.songId, r]));

    const targets: ImportedGoalTarget[] = (memo.reportData.steps ?? [])
      .map((step) => {
        const row = rowBySongId.get(step.songId);
        if (!row) return null;
        const maxScore = row.notes * 2;
        return {
          songId: row.songId,
          title: row.title,
          difficulty: row.difficulty,
          difficultyLevel: row.difficultyLevel,
          notes: row.notes,
          toExScore: Math.min(maxScore, Math.max(0, step.toExScore)),
          wrScore: row.wrScore != null ? Number(row.wrScore) : null,
          kaidenAvg: row.kaidenAvg != null ? Number(row.kaidenAvg) : null,
          coef: row.coef != null ? Number(row.coef) : null,
          mu: row.mu != null ? Number(row.mu) : null,
          sigma: row.sigma != null ? Number(row.sigma) : null,
          residualVar: row.residualVar != null ? Number(row.residualVar) : null,
        };
      })
      .filter((t): t is ImportedGoalTarget => t != null);

    return { result: ok({ targets }), targetUserId: userId, viewerId: userId };
  } catch (error: unknown) {
    return {
      result: err(500, toErrorMessage(error)),
      targetUserId: userId,
      viewerId: null,
    };
  }
}
