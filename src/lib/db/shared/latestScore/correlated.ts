import { sql, type QueryCreator } from "kysely";
import type { Database } from "@/types/db";
import { visibleFollowingIds } from "@/lib/db/shared/latestScore/followings";
import { LatestScoreTable } from "@/lib/db/shared/latestScore/types";

/**
 * JOIN ON 句に埋め込む相関サブクエリ版の最新 logId 取得式。複数の最新スコアを同一クエリ内で並列に JOIN する場合に使う。
 *
 * @param db - Kysely の接続またはトランザクション
 * @param params.table - 対象テーブル（scores | allScores）
 * @param params.alias - サブクエリ内のテーブル別名（クエリ内で一意）
 * @param params.songIdRef - 相関先の外側 songId 参照（例: s.songId）
 * @param params.version - バージョン番号
 * @param params.userId - 対象ユーザーを固定1人に絞る場合
 * @param params.followersOf - 対象を viewer のフォロー中一覧に絞る場合の viewerId
 * @param params.userIdRef - 外側テーブルの userId 列に相関させる場合（userId/followersOf と排他）
 */
export function correlatedLatestLogId(
  db: QueryCreator<Database>,
  params: {
    table: LatestScoreTable;
    alias: string;
    songIdRef: string;
    version: string;
    userId?: string;
    followersOf?: string;
    userIdRef?: string;
  },
) {
  const { table, alias, songIdRef, version, userId, followersOf, userIdRef } =
    params;
  const userIdColumn = sql.ref<string>(`${alias}.userId`);

  // 別名は実行時に決まるため型では固定の名前とみなし、列は sql.ref で参照する
  const sub = db
    .selectFrom(`${table} as ${alias}` as "scores as latest")
    .select((eb) => eb.fn.max(sql.ref<number>(`${alias}.logId`)).as("m"))
    .where(sql.ref<string>(`${alias}.version`), "=", version)
    .where(sql.ref(`${alias}.songId`), "=", sql.ref(songIdRef));

  if (userId) return sub.where(userIdColumn, "=", userId);
  if (followersOf) {
    return sub.where(userIdColumn, "in", visibleFollowingIds(db, followersOf));
  }
  if (userIdRef) return sub.where(userIdColumn, "=", sql.ref<string>(userIdRef));
  return sub;
}
