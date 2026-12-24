import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { optimizeGoalsRepo } from "@/lib/db/domains/bpiOptimizer/goals";
import { optimizeGoalStepsRepo } from "@/lib/db/domains/bpiOptimizer/goalSteps";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import { defaultGoalName, GOAL_NAME_MAX_LENGTH } from "@/utils/goals/name";

/** 最適化結果（目標）を曲別データと一緒に保存し、reportId を返す */
export async function saveOptimizeGoal(
  userId: string,
  targetBpi: number,
  reportData: OptimizationResult,
  kind: "auto" | "custom" = "auto",
  name?: string,
): Promise<string> {
  const reportId = uuidv4();
  const goalName = (
    name?.trim() ||
    defaultGoalName(
      kind,
      reportData.targetTotalBpi,
      reportData.steps.map((s) => s.title),
    )
  ).slice(0, GOAL_NAME_MAX_LENGTH);
  await db.transaction().execute(async (trx) => {
    await optimizeGoalsRepo.insert(trx, { reportId, userId, targetBpi, reportData, kind, name: goalName });
    await optimizeGoalStepsRepo.insertAll(trx, reportId, reportData.steps);
  });
  return reportId;
}

/** 保存済みの目標を上書きする。対象が userId の所有物でなければ何もせず false を返す */
export async function updateOptimizeGoal(
  userId: string,
  reportId: string,
  targetBpi: number,
  reportData: OptimizationResult,
  kind: "auto" | "custom",
): Promise<boolean> {
  return await db.transaction().execute(async (trx) => {
    const updated = await optimizeGoalsRepo.update(trx, { reportId, userId, targetBpi, reportData, kind });
    if (!updated) return false;

    // reportData は全体を上書きする値なので、曲の追加・削除・順序変更も含めて全件を入れ直す
    await optimizeGoalStepsRepo.deleteByReportId(trx, reportId);
    await optimizeGoalStepsRepo.insertAll(trx, reportId, reportData.steps);
    return true;
  });
}
