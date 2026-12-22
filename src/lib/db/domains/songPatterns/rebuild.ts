import { sql } from "kysely";
import { db } from "@/lib/db";
import type { RankedChart } from "@/lib/tickets/songPatterns";

/** 作り直し中の表と、入れ替え後に残す元の表。型定義（Database）には載せない一時的な表 */
const NEXT = sql.table("songPatterns_next");
const OLD = sql.table("songPatterns_old");
const FOCUS_NEXT = sql.table("songPatternFocus_next");
const FOCUS_OLD = sql.table("songPatternFocus_old");
const BREAKDOWNS_NEXT = sql.table("songOptionBreakdowns_next");
const BREAKDOWNS_OLD = sql.table("songOptionBreakdowns_old");

/**
 * 外部キーの名前。RENAME TABLE が自動の名前（表名_ibfk_N）を付け替えるかは lower_case_table_names 等で変わり、
 * 入れ替えで名前がぶつかることがあるので、名前を明示して今の songPatterns と違うほうを使う
 */
const FK_NAMES = ["fk_songPatterns_songId_a", "fk_songPatterns_songId_b"] as const;
const FOCUS_FK_NAMES = ["fk_songPatternFocus_songId_a", "fk_songPatternFocus_songId_b"] as const;
const BREAKDOWNS_FK_NAMES = ["fk_songOptionBreakdowns_songId_a", "fk_songOptionBreakdowns_songId_b"] as const;

/** 今の表で使っていないほうの外部キーの名前 */
async function freeFk(table: string, names: readonly string[]) {
  const { rows } = await sql<{ name: string }>`SELECT CONSTRAINT_NAME AS name FROM information_schema.REFERENTIAL_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE() AND LOWER(TABLE_NAME) = ${table.toLowerCase()}`.execute(db);
  const inUse = new Set(rows.map((r) => r.name.toLowerCase()));
  return sql.id(names.find((n) => !inUse.has(n.toLowerCase()))!);
}

/**
 * songPatterns の作り直し。新しい表に全件入れてから RENAME TABLE で一度に入れ替え、作り直しの途中を見せない。
 * 列・索引は migrations/schema.sql の songPatterns・songPatternFocus・songOptionBreakdowns と同じにする
 */
class SongPatternsRebuildRepository {
  /** 作り直し用の表を作る。前回の入れ替えで残した songPatterns_old は、外部キーの名前を空けるためにここで消す */
  async createNext(): Promise<void> {
    for (const t of [NEXT, OLD, FOCUS_NEXT, FOCUS_OLD, BREAKDOWNS_NEXT, BREAKDOWNS_OLD]) await sql`DROP TABLE IF EXISTS ${t}`.execute(db);
    const fk = await freeFk("songPatterns", FK_NAMES);
    const focusFk = await freeFk("songPatternFocus", FOCUS_FK_NAMES);
    const breakdownsFk = await freeFk("songOptionBreakdowns", BREAKDOWNS_FK_NAMES);
    await sql`CREATE TABLE ${NEXT} (
      songId int NOT NULL,
      pattern varchar(10) NOT NULL,
      score double NOT NULL,
      patternRank smallint unsigned NOT NULL,
      topRatio double NOT NULL,
      z double NOT NULL,
      focusRank1 smallint unsigned NULL,
      focusTopRatio1 double NULL,
      focusRank2 smallint unsigned NULL,
      focusTopRatio2 double NULL,
      focusRank3 smallint unsigned NULL,
      focusTopRatio3 double NULL,
      PRIMARY KEY (songId, pattern),
      KEY idx_pattern_score (pattern, score DESC),
      KEY idx_pattern_topRatio (pattern, topRatio, z DESC),
      KEY idx_pattern_focusTopRatio1 (pattern, focusTopRatio1, z DESC),
      CONSTRAINT ${fk} FOREIGN KEY (songId) REFERENCES songs (songId) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`.execute(db);
    await sql`CREATE TABLE ${FOCUS_NEXT} (
      songId int NOT NULL,
      slot tinyint unsigned NOT NULL,
      element varchar(16) NOT NULL,
      margin double NOT NULL,
      PRIMARY KEY (songId, slot),
      CONSTRAINT ${focusFk} FOREIGN KEY (songId) REFERENCES songs (songId) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`.execute(db);
    await sql`CREATE TABLE ${BREAKDOWNS_NEXT} (
      songId int NOT NULL,
      pattern varchar(10) NOT NULL,
      handStreak float NOT NULL,
      sameHandChord float NOT NULL,
      scratchHand float NOT NULL,
      bssHand float NOT NULL,
      chargeHand float NOT NULL,
      trill67 float NOT NULL,
      PRIMARY KEY (songId, pattern),
      CONSTRAINT ${breakdownsFk} FOREIGN KEY (songId) REFERENCES songs (songId) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`.execute(db);
  }

  /** 1 譜面分（5040 行と、重視する要素・オプションの並びの点の内訳）をまとめて入れる */
  async insertNext({ rows, focus, breakdowns }: Extract<RankedChart, { ok: true }>): Promise<void> {
    if (rows.length > 0) {
      const values = rows.map(
        (r) =>
          sql`(${r.songId}, ${r.pattern}, ${r.score}, ${r.patternRank}, ${r.topRatio}, ${r.z}, ${r.focusRank1}, ${r.focusTopRatio1}, ${r.focusRank2}, ${r.focusTopRatio2}, ${r.focusRank3}, ${r.focusTopRatio3})`,
      );
      await sql`INSERT INTO ${NEXT} (songId, pattern, score, patternRank, topRatio, z, focusRank1, focusTopRatio1, focusRank2, focusTopRatio2, focusRank3, focusTopRatio3)
        VALUES ${sql.join(values)}`.execute(db);
    }
    if (focus.length > 0) {
      await sql`INSERT INTO ${FOCUS_NEXT} (songId, slot, element, margin) VALUES ${sql.join(focus.map((f) => sql`(${f.songId}, ${f.slot}, ${f.element}, ${f.margin})`))}`.execute(db);
    }
    if (breakdowns.length > 0) {
      const values = breakdowns.map((b) => sql`(${b.songId}, ${b.pattern}, ${b.handStreak}, ${b.sameHandChord}, ${b.scratchHand}, ${b.bssHand}, ${b.chargeHand}, ${b.trill67})`);
      await sql`INSERT INTO ${BREAKDOWNS_NEXT} (songId, pattern, handStreak, sameHandChord, scratchHand, bssHand, chargeHand, trill67) VALUES ${sql.join(values)}`.execute(db);
    }
  }

  async countNext(): Promise<{ songs: number; rows: number }> {
    const { rows } = await sql<{ songs: number; rowCount: number }>`SELECT COUNT(DISTINCT songId) AS songs, COUNT(*) AS rowCount FROM ${NEXT}`.execute(db);
    return { songs: Number(rows[0]?.songs ?? 0), rows: Number(rows[0]?.rowCount ?? 0) };
  }

  /**
   * 新しい表を songPatterns・songPatternFocus・songOptionBreakdowns にし、元の表は _old として残す（次の作り直しまで、戻すときに使える）。
   * 3 つの表を 1 つの RENAME TABLE で入れ替え、一部だけ新しい状態を見せない
   */
  async swapNext(): Promise<void> {
    await sql`DROP TABLE IF EXISTS ${OLD}`.execute(db);
    await sql`DROP TABLE IF EXISTS ${FOCUS_OLD}`.execute(db);
    await sql`DROP TABLE IF EXISTS ${BREAKDOWNS_OLD}`.execute(db);
    await sql`CREATE TABLE IF NOT EXISTS songPatternFocus (songId int NOT NULL, slot tinyint unsigned NOT NULL, element varchar(16) NOT NULL, PRIMARY KEY (songId, slot))`.execute(db);
    await sql`CREATE TABLE IF NOT EXISTS songOptionBreakdowns (songId int NOT NULL, pattern varchar(10) NOT NULL, PRIMARY KEY (songId, pattern))`.execute(db);
    await sql`RENAME TABLE songPatterns TO ${OLD}, ${NEXT} TO songPatterns, songPatternFocus TO ${FOCUS_OLD}, ${FOCUS_NEXT} TO songPatternFocus, songOptionBreakdowns TO ${BREAKDOWNS_OLD}, ${BREAKDOWNS_NEXT} TO songOptionBreakdowns`.execute(db);
  }
}

export const songPatternsRebuildRepo = new SongPatternsRebuildRepository();
