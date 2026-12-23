import { sql, type QueryCreator } from "kysely";
import type { Database } from "@/types/db";

/**
 * 現在有効な songDef（isCurrent = 1）に絞り込むサブクエリの基点。呼び出し側で select を続けて as(alias) し、JOIN に渡す。
 */
export function currentSongDefSubquery(db: QueryCreator<Database>) {
  return db.selectFrom("songDef").where("isCurrent", "=", 1);
}

/**
 * songId のインデックスを強制した `songDef as sd` のテーブル式。`sd.songId`・`sd.isCurrent`・{@link currentSongDefIdOf} の条件で結合する。
 * MariaDB 10.11 は小さい songDef に索引参照より全件照合（BNL）を選び、本番の /scores で 0.5〜1.7 秒かかるため指定する。
 */
export const songDefAsSdBySongId = sql`${sql.table("songDef")} as ${sql.id("sd")} force index (${sql.id("songId_difficulty")})` as unknown as "songDef as sd";

/**
 * 曲の現在有効な songDef の defId を返す相関サブクエリ。定義値は過去時点を再現せず常に最新を使う。
 *
 * @param db - Kysely の接続またはトランザクション
 * @param songIdColumn - 外側のクエリの songId 列への参照（例: s.songId）
 */
export function currentSongDefIdOf(
  db: QueryCreator<Database>,
  songIdColumn: string,
) {
  return db
    .selectFrom("songDef as sd_cur")
    .select((eb) => eb.fn.max("sd_cur.defId").as("maxDefId"))
    .where("sd_cur.songId", "=", sql.ref<number>(songIdColumn))
    .where("sd_cur.isCurrent", "=", 1);
}
