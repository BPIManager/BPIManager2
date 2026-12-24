import { db } from "@/lib/db";
import type { Transaction } from "kysely";
import type { Database } from "@/types/db";
import type { OptimizationResult } from "@/types/bpi-optimizer";
import { GOAL_COLUMNS, goalValues } from "@/lib/db/domains/bpiOptimizer/mapping";

/** 保存目標（optimizeGoals）。曲別データは optimizeGoalStepsRepo が持つ */
class OptimizeGoalsRepository {
  async insert(
    trx: Transaction<Database>,
    goal: {
      reportId: string;
      userId: string;
      targetBpi: number;
      reportData: OptimizationResult;
      kind: "auto" | "custom";
      name: string;
    },
  ): Promise<void> {
    await trx
      .insertInto("optimizeGoals")
      .values({
        ...goalValues(goal.reportId, goal.userId, goal.targetBpi, goal.reportData, goal.kind),
        name: goal.name,
      })
      .execute();
  }

  /** 対象が userId の所有物でなければ何もせず false を返す */
  async update(
    trx: Transaction<Database>,
    goal: {
      reportId: string;
      userId: string;
      targetBpi: number;
      reportData: OptimizationResult;
      kind: "auto" | "custom";
    },
  ): Promise<boolean> {
    const {
      reportId: _reportId,
      userId: _userId,
      ...updatable
    } = goalValues(goal.reportId, goal.userId, goal.targetBpi, goal.reportData, goal.kind);
    const result = await trx
      .updateTable("optimizeGoals")
      .set(updatable)
      .where("userId", "=", goal.userId)
      .where("reportId", "=", goal.reportId)
      .executeTakeFirst();
    return Number(result.numUpdatedRows) > 0;
  }

  /** ユーザーの目標を保存日時の降順で取得する（曲別データは含まない） */
  async listByUserId(userId: string) {
    return db
      .selectFrom("optimizeGoals")
      .select(GOAL_COLUMNS)
      .where("userId", "=", userId)
      .orderBy("createdAt", "desc")
      .execute();
  }

  /** ユーザーを問わず 1 件取得する（曲別データは含まない） */
  async findByReportId(reportId: string) {
    return db
      .selectFrom("optimizeGoals")
      .select([...GOAL_COLUMNS, "userId"])
      .where("reportId", "=", reportId)
      .executeTakeFirst();
  }

  /**
   * 目標の名前だけを変更する。対象がuserIdの所有物でない場合は`false`を返す。
   */
  async rename(
    userId: string,
    reportId: string,
    name: string,
  ): Promise<boolean> {
    const result = await db
      .updateTable("optimizeGoals")
      .set({ name })
      .where("userId", "=", userId)
      .where("reportId", "=", reportId)
      .executeTakeFirst();
    return Number(result.numUpdatedRows) > 0;
  }

  /**
   * 特定の目標を削除する（曲別データは`optimizeGoalSteps`のFK CASCADEで連動削除される）
   */
  async delete(userId: string, reportId: string): Promise<boolean> {
    const result = await db
      .deleteFrom("optimizeGoals")
      .where("userId", "=", userId)
      .where("reportId", "=", reportId)
      .executeTakeFirst();

    return Number(result.numDeletedRows) > 0;
  }
}

export const optimizeGoalsRepo = new OptimizeGoalsRepository();
