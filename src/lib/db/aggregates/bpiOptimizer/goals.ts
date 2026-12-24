import { db } from "@/lib/db";
import type { OptimizationStep } from "@/types/bpi-optimizer";
import { optimizeGoalsRepo } from "@/lib/db/domains/bpiOptimizer/goals";
import {
  rowToStep,
  toStoredGoal,
  type StoredOptimizeGoal,
} from "@/lib/db/domains/bpiOptimizer/mapping";

/** 曲名・現在の定義値は保存していないため、曲別データに songs・songDef を結合して引く */
async function getStepsByReportIds(
  reportIds: string[],
): Promise<Map<string, OptimizationStep[]>> {
  if (reportIds.length === 0) return new Map();
  const rows = await db
    .selectFrom("optimizeGoalSteps as s")
    .leftJoin("songs as sg", "sg.songId", "s.songId")
    .leftJoin("songDef as sd", (join) =>
      join.onRef("sd.songId", "=", "s.songId").on("sd.isCurrent", "=", 1),
    )
    .select([
      "s.reportId",
      "s.rank",
      "s.songId",
      "sg.title",
      "sg.difficulty",
      "sg.difficultyLevel",
      "sg.notes",
      "sd.kaidenAvg",
      "sd.wrScore",
      "sd.coef",
      "sd.mu",
      "sd.sigma",
      "sd.residualVar",
      "s.fromExScore",
      "s.toExScore",
      "s.exScoreGap",
      "s.bpiGain",
      "s.cumulativeTotalBpi",
      "s.isUnplayed",
      "s.radarCategory",
      "s.isRadarStrength",
    ])
    .where("s.reportId", "in", reportIds)
    .orderBy("s.reportId", "asc")
    .orderBy("s.rank", "asc")
    .execute();

  const map = new Map<string, OptimizationStep[]>();
  for (const row of rows) {
    const list = map.get(row.reportId) ?? [];
    list.push(rowToStep(row));
    map.set(row.reportId, list);
  }
  return map;
}

/** 保存目標を、曲別データまで組み立てた reportData の形で返す */
class OptimizeGoalsAggregateRepository {
  /** ユーザーの目標一覧を保存日時の降順で取得する */
  async getByUserId(userId: string): Promise<StoredOptimizeGoal[]> {
    const goals = await optimizeGoalsRepo.listByUserId(userId);
    const stepsByReportId = await getStepsByReportIds(
      goals.map((g) => g.reportId),
    );
    return goals.map((g) =>
      toStoredGoal(g, userId, stepsByReportId.get(g.reportId) ?? []),
    );
  }

  /** ユーザーを問わず目標1件を取得する。共有された曲目を、共有元の userId を知らずにインポートできるようにするため。 */
  async getByReportId(reportId: string): Promise<StoredOptimizeGoal | null> {
    const goal = await optimizeGoalsRepo.findByReportId(reportId);
    if (!goal) return null;
    const stepsByReportId = await getStepsByReportIds([reportId]);
    return toStoredGoal(goal, goal.userId, stepsByReportId.get(reportId) ?? []);
  }
}

export const optimizeGoalsAggregateRepo =
  new OptimizeGoalsAggregateRepository();
