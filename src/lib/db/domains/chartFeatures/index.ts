import type { ChartFeature } from "@bpim/chart-detect";
import { db } from "@/lib/db";

/** `chartFeatures` テーブル（スコアの予想に使う譜面の量）を所有するリポジトリ。songId は allSongs のもの */
class ChartFeaturesRepository {
  async getAll() {
    return await db.selectFrom("chartFeatures").select(["songId", "scratchRun", "scratchRunFast", "densityTop", "densityMid"]).execute();
  }

  async upsert(songId: number, features: Record<ChartFeature, number>, detectVersion: number): Promise<void> {
    const values = { ...features, detectVersion };
    await db
      .insertInto("chartFeatures")
      .values({ songId, ...values })
      .onDuplicateKeyUpdate(values)
      .execute();
  }
}

export const chartFeaturesRepo = new ChartFeaturesRepository();
