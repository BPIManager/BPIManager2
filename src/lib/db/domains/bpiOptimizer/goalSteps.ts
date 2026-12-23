import type { Transaction } from "kysely";
import type { Database } from "@/types/db";
import type { OptimizationStep } from "@/types/bpi-optimizer";
import { stepToRow } from "@/lib/db/domains/bpiOptimizer/mapping";

/** 保存目標の曲別データ（optimizeGoalSteps） */
class OptimizeGoalStepsRepository {
  async insertAll(
    trx: Transaction<Database>,
    reportId: string,
    steps: OptimizationStep[],
  ): Promise<void> {
    if (steps.length === 0) return;
    await trx
      .insertInto("optimizeGoalSteps")
      .values(steps.map((s) => stepToRow(reportId, s)))
      .execute();
  }

  async deleteByReportId(
    trx: Transaction<Database>,
    reportId: string,
  ): Promise<void> {
    await trx
      .deleteFrom("optimizeGoalSteps")
      .where("reportId", "=", reportId)
      .execute();
  }
}

export const optimizeGoalStepsRepo = new OptimizeGoalStepsRepository();
