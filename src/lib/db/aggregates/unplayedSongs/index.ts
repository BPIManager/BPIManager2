import { db } from "@/lib/db";
import { currentSongDefIdOf, songDefAsSdBySongId } from "@/lib/db/shared/songDef";

/**
 * 指定ユーザーが未プレイの楽曲を、曲定義（WRスコア・皆伝平均・補正係数）付きで songs/songDef/scores を横断して取得する。
 * 単一ドメインに収まらないため aggregates に置く。
 */
class UnplayedSongsAggregateRepository {
  /**
   * 指定ユーザー・バージョンで未プレイの楽曲一覧を取得する。
   *
   * @param userId - ユーザー ID
   * @param version - バージョン番号文字列
   */
  async getUnplayedSongs(userId: string, version: string) {
    return await db
      .selectFrom("songs as s")
      .innerJoin(songDefAsSdBySongId, (join) =>
        join
          .onRef("sd.songId", "=", "s.songId")
          .on("sd.isCurrent", "=", 1)
          .on("sd.defId", "=", currentSongDefIdOf(db, "s.songId")),
      )
      .leftJoin(
        (qb) =>
          qb
            .selectFrom("scores as sc")
            .select([
              "sc.songId as sc_songId",
              "sc.exScore",
              "sc.bpi",
              "sc.clearState",
              "sc.missCount",
              "sc.lastPlayed",
              "sc.logId",
            ])
            .where("sc.userId", "=", userId)
            .where("sc.version", "=", version)
            .where("sc.logId", "=", (eb) =>
              eb
                .selectFrom("scores as sc2")
                .select((s) => s.fn.max("logId").as("m"))
                .where("sc2.userId", "=", userId)
                .where("sc2.version", "=", version)
                .whereRef("sc2.songId", "=", "sc.songId"),
            )
            .as("my"),
        (join) => join.onRef("my.sc_songId", "=", "s.songId"),
      )
      .select([
        "s.songId",
        "s.title",
        "s.notes",
        "s.bpm",
        "s.difficulty",
        "s.difficultyLevel",
        "s.releasedVersion",
        "sd.wrScore",
        "sd.kaidenAvg",
        "sd.coef",
        "sd.mu",
        "sd.sigma",
        "sd.residualVar",
      ])
      .where("my.sc_songId", "is", null)
      .where((eb) =>
        eb.or([eb("s.deletedAt", "is", null), eb("s.deletedAt", ">", version)]),
      )
      .orderBy("s.difficultyLevel", "desc")
      .orderBy("s.title", "asc")
      .execute();
  }
}

export const unplayedSongsAggregateRepo = new UnplayedSongsAggregateRepository();
