import { sql, type RawBuilder } from "kysely";
import { db } from "@/lib/db";
import { IIDXVersion } from "@/types/iidx/version";

import { currentSongDefSubquery } from "@/lib/db/shared/songDef";
import { looseTitle, TITLE_SEPARATORS } from "@/utils/songs/looseTitle";

interface SearchSongsParams {
  version: IIDXVersion;
  title?: string;
  difficulty?: string;
  difficultyLevel?: number;
  limit: number;
}

/** looseTitle と同じ記号を曲名の列から除く式。大文字小文字と全角半角は、列の照合順序が同一視する */
const looseTitleColumn = TITLE_SEPARATORS.reduce<RawBuilder<string>>((expr, c) => sql<string>`replace(${expr}, ${c}, '')`, sql<string>`s.title`);

/**
 * 楽曲の一覧・検索・レベル別メタ情報の取得を担当するリポジトリクラス。
 */
class SongSearchRepository {
  /**
   * 指定バージョンの楽曲一覧を取得する。
   * songs + songDef (isCurrent=1) を結合して返す。
   *
   * @param version - バージョン番号文字列（例: "33"）
   * @returns 楽曲一覧
   */
  async getSongList(version: IIDXVersion) {
    const isInf = version === "INF";
    const versionNum = isInf ? null : parseInt(version, 10);

    return await db
      .selectFrom("songs as s")
      .leftJoin(
        () =>
          currentSongDefSubquery(db)
            .select(["songId", "wrScore", "kaidenAvg", "coef", "mu", "sigma", "residualVar"])
            .as("def"),
        (join) => join.onRef("def.songId", "=", "s.songId"),
      )
      .select([
        "s.songId",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
        "s.notes",
        "s.bpm",
        "s.textage",
        "def.wrScore",
        "def.kaidenAvg",
        "def.coef",
        "def.mu",
        "def.sigma",
        "def.residualVar",
      ])
      .$if(!isInf, (qb) =>
        qb
          .where("s.releasedVersion", "<=", versionNum!)
          .where((eb) =>
            eb.or([
              eb("s.deletedAt", "is", null),
              eb("s.deletedAt", ">", version),
            ]),
          ),
      )
      .orderBy("s.title", "asc")
      .orderBy("s.difficulty", "asc")
      .execute();
  }

  /**
   * 楽曲マスタをタイトル・難易度・難易度レベルで絞り込み検索する。
   * `getSongList` より軽量なフィールドのみ返す。
   * 入力どおりの曲名で見つからなければ、空白や記号の違いを無視して探す（「VOXUP」→「VOX UP」）。
   *
   * @param params.version - バージョン番号文字列（例: "33"）
   * @param params.title - 楽曲タイトルの部分一致検索文字列
   * @param params.difficulty - 難易度表記の完全一致（例: "ANOTHER"）
   * @param params.difficultyLevel - 難易度レベルの完全一致
   * @param params.limit - 取得件数上限
   */
  async searchSongs(params: SearchSongsParams) {
    const songs = await this.findSongs(params, false);
    return songs.length === 0 && params.title && looseTitle(params.title) ? this.findSongs(params, true) : songs;
  }

  private async findSongs({ version, title, difficulty, difficultyLevel, limit }: SearchSongsParams, loose: boolean) {
    const isInf = version === "INF";
    const versionNum = isInf ? null : parseInt(version, 10);

    let query = db
      .selectFrom("songs as s")
      .leftJoin(
        currentSongDefSubquery(db)
          .select(["songId", "wrScore", "kaidenAvg", "coef", "mu", "sigma", "residualVar"])
          .as("d"),
        (join) => join.onRef("d.songId", "=", "s.songId"),
      )
      .select([
        "s.songId",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
        "s.notes",
        "s.bpm",
        "s.releasedVersion",
        "d.wrScore",
        "d.kaidenAvg",
        "d.coef",
        "d.mu",
        "d.sigma",
        "d.residualVar",
      ])
      .$if(!isInf, (qb) =>
        qb
          .where("s.releasedVersion", "<=", versionNum!)
          .where((eb) =>
            eb.or([
              eb("s.deletedAt", "is", null),
              eb("s.deletedAt", ">", version),
            ]),
          ),
      );

    if (title) {
      query = loose ? query.where(looseTitleColumn, "like", `%${looseTitle(title)}%`) : query.where("s.title", "like", `%${title}%`);
    }
    if (difficulty) {
      query = query.where("s.difficulty", "=", difficulty);
    }
    if (difficultyLevel !== undefined) {
      query = query.where("s.difficultyLevel", "=", difficultyLevel);
    }

    return await query
      .orderBy("s.title", "asc")
      .orderBy("s.difficulty", "asc")
      .limit(limit)
      .execute();
  }

  /**
   * 難易度レベル・難易度表記で絞り込んだ楽曲の songId/title/difficulty のみを返す（軽量メタ情報）。
   */
  async getMetaByLevelAndDifficulties(
    level: number,
    difficulties: readonly string[],
  ) {
    return await db
      .selectFrom("songs as m")
      .leftJoin(
        () =>
          currentSongDefSubquery(db)
            .select(["songId", "wrScore", "kaidenAvg", "coef", "mu", "sigma", "residualVar"])
            .as("def"),
        (join) => join.onRef("def.songId", "=", "m.songId"),
      )
      .select([
        "m.songId",
        "m.title",
        "m.difficulty",
        "m.notes",
        "def.wrScore",
        "def.kaidenAvg",
        "def.coef",
        "def.mu",
        "def.sigma",
        "def.residualVar",
      ])
      .where("m.difficultyLevel", "=", level)
      .where("m.difficulty", "in", difficulties as string[])
      .execute();
  }
}

export const songSearchRepo = new SongSearchRepository();
