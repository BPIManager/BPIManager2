import { db } from "@/lib/db";

/** `songPatternTraits`（当たり譜面のオプションの判断に使う譜面の値）を所有するリポジトリ */
class SongPatternTraitsRepository {
  /** 譜面のガチ押しのノーツの割合。作っていない譜面は null */
  async getGachiRatio(songId: number): Promise<number | null> {
    const row = await db.selectFrom("songPatternTraits").select("gachiRatio").where("songId", "=", songId).executeTakeFirst();
    return row ? Number(row.gachiRatio) : null;
  }

  async upsert(songId: number, gachiRatio: number): Promise<void> {
    await db.insertInto("songPatternTraits").values({ songId, gachiRatio }).onDuplicateKeyUpdate({ gachiRatio }).execute();
  }
}

export const songPatternTraitsRepo = new SongPatternTraitsRepository();
