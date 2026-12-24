import { db } from "@/lib/db";
import { currentSongDefIdOf, songDefAsSdBySongId } from "@/lib/db/shared/songDef";

/**
 * プレイヤーが1位を獲得している譜面の一覧。
 * BPI算出用の定義はLEVEL 11/12のみ存在する`songs`/`songDef`側からtitle+difficultyで引く
 * （topRankersは全難易度の`allSongs`を参照するため）。
 */
export const topRankersListRepo = {
  async getListByVersion(iidxId: string, version: string) {
    return await db
      .selectFrom("topRankers as t")
      .innerJoin("allSongs as s", "s.songId", "t.songId")
      .leftJoin("songs as bs", (join) =>
        join.onRef("bs.title", "=", "s.title").onRef("bs.difficulty", "=", "s.difficulty"),
      )
      .leftJoin(songDefAsSdBySongId, (join) =>
        join
          .onRef("sd.songId", "=", "bs.songId")
          .on("sd.isCurrent", "=", 1)
          .on("sd.defId", "=", currentSongDefIdOf(db, "bs.songId")),
      )
      .select([
        "s.songId",
        "s.title",
        "s.notes",
        "s.bpm",
        "s.difficulty",
        "s.difficultyLevel",
        "s.releasedVersion",
        "t.areaId",
        "t.exScore",
        "sd.wrScore",
        "sd.kaidenAvg",
        "sd.coef",
        "sd.mu",
        "sd.sigma",
        "sd.residualVar",
      ])
      .where("t.iidxId", "=", iidxId)
      .where("t.version", "=", version)
      .execute();
  },
};
