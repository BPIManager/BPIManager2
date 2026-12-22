import { db } from "@/lib/db";
import type { Database } from "@/types/db";
import { sql, type Insertable } from "kysely";

export type NewSongBpiOffset = Insertable<Database["songBpiOffsets"]>;

/** `songBpiOffsets` テーブル（曲ごとの単曲 BPI の出やすさ）を所有するリポジトリ */
class SongBpiOffsetsRepository {
  async bulkUpsert(rows: NewSongBpiOffset[]): Promise<void> {
    if (rows.length === 0) return;
    await db
      .insertInto("songBpiOffsets")
      .values(rows)
      .onDuplicateKeyUpdate({ bpiOffset: sql`VALUES(bpiOffset)`, players: sql`VALUES(players)`, updatedAt: sql`NOW()` })
      .execute();
  }

  /** songId → 単曲 BPI の出やすさ。集計前なら空 */
  async getAll(): Promise<Map<number, number>> {
    const rows = await db.selectFrom("songBpiOffsets").select(["songId", "bpiOffset"]).execute();
    return new Map(rows.map((r) => [r.songId, Number(r.bpiOffset)]));
  }
}

export const songBpiOffsetsRepo = new SongBpiOffsetsRepository();
