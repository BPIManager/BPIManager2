import { db } from "@/lib/db";
import type { Database } from "@/types/db";
import { sql, type Insertable, type Transaction } from "kysely";

/** 1 回の bulk UPSERT に含める最大行数 */
const CHUNK_SIZE = 1000;

export type NewUserElementCache = Insertable<Database["userElementCache"]>;

/** `userElementCache` テーブル（要素ごとの総合 BPI の集計キャッシュ）を所有するリポジトリ */
class UserElementsRepository {
  async bulkUpsert(rows: NewUserElementCache[]): Promise<void> {
    for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
      await db
        .insertInto("userElementCache")
        .values(rows.slice(i, i + CHUNK_SIZE))
        .onDuplicateKeyUpdate({ totalBpi: sql`VALUES(totalBpi)`, updatedAt: sql`NOW()` })
        .execute();
    }
  }

  /** スコアが全消去されたユーザーの古い集計を消す */
  async deleteForUsers(userIds: string[], version: string): Promise<void> {
    for (let i = 0; i < userIds.length; i += CHUNK_SIZE) {
      await db
        .deleteFrom("userElementCache")
        .where("userId", "in", userIds.slice(i, i + CHUNK_SIZE))
        .where("version", "=", version)
        .execute();
    }
  }

  async deleteByUser(trx: Transaction<Database>, userId: string): Promise<void> {
    await trx.deleteFrom("userElementCache").where("userId", "=", userId).execute();
  }

  /**
   * 要素ごとの、自分より総合 BPI が高いユーザーの数と、集計済みの自分以外のユーザーの数。
   * @param totals 要素 → 自分の総合 BPI
   */
  async countAbove(version: string, userId: string, totals: Map<string, number>): Promise<Map<string, { above: number; others: number }>> {
    if (totals.size === 0) return new Map();
    const mine = sql.join([...totals].map(([element, bpi]) => sql`WHEN ${element} THEN ${bpi.toFixed(2)}`), sql` `);
    const rows = await db
      .selectFrom("userElementCache")
      .select(["element", (eb) => eb.fn.countAll().as("others"), sql<number>`SUM(totalBpi > CAST(CASE element ${mine} END AS DECIMAL(5,2)))`.as("above")])
      .where("version", "=", version)
      .where("userId", "!=", userId)
      .groupBy("element")
      .execute();
    return new Map(rows.map((r) => [r.element, { above: Number(r.above ?? 0), others: Number(r.others) }]));
  }
}

export const userElementsRepo = new UserElementsRepository();
