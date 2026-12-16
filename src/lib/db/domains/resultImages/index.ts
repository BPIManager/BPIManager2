import { db } from "@/lib/db";

export interface NewResultImage {
  id: string;
  userId: string;
  songId: number | null;
  exScore: number | null;
  caption: string | null;
  r2Key: string;
  contentType: string;
  bytes: number;
  width: number;
  height: number;
}

/**
 * resultImages（リザルトギャラリーの画像の台帳。本体は R2）の参照・更新
 */
class ResultImagesRepository {
  async create(image: NewResultImage) {
    await db.insertInto("resultImages").values(image).execute();
  }

  async getById(userId: string, id: string) {
    return await db
      .selectFrom("resultImages")
      .selectAll()
      .where("userId", "=", userId)
      .where("id", "=", id)
      .executeTakeFirst();
  }

  async markReady(userId: string, id: string) {
    await db
      .updateTable("resultImages")
      .set({ status: "ready" })
      .where("userId", "=", userId)
      .where("id", "=", id)
      .execute();
  }

  /** 公開済み（アップロードを確かめた）画像を、写っている譜面と一緒に新しい順に。idx_result_images_user で引く */
  async listReady(userId: string) {
    return await db
      .selectFrom("resultImages as r")
      .leftJoin("allSongs as s", "s.songId", "r.songId")
      .select([
        "r.id",
        "r.songId",
        "r.exScore",
        "r.caption",
        "r.r2Key",
        "r.width",
        "r.height",
        "r.createdAt",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
      ])
      .where("r.userId", "=", userId)
      .where("r.status", "=", "ready")
      .orderBy("r.createdAt", "desc")
      .execute();
  }

  /** 上限の判定に使う。途中で止まった pending も枠を使う */
  async countByUser(userId: string): Promise<number> {
    const row = await db
      .selectFrom("resultImages")
      .select((eb) => eb.fn.countAll().as("count"))
      .where("userId", "=", userId)
      .executeTakeFirst();
    return Number(row?.count ?? 0);
  }

  /** 退会時に R2 側も消すための置き場所の一覧 */
  async getKeysByUser(userId: string): Promise<string[]> {
    const rows = await db
      .selectFrom("resultImages")
      .select("r2Key")
      .where("userId", "=", userId)
      .execute();
    return rows.map((r) => r.r2Key);
  }

  async delete(userId: string, id: string) {
    await db
      .deleteFrom("resultImages")
      .where("userId", "=", userId)
      .where("id", "=", id)
      .execute();
  }
}

export const resultImagesRepo = new ResultImagesRepository();
