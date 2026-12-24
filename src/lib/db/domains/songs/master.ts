import { db } from "@/lib/db";
import type { Transaction } from "kysely";
import type { Database } from "@/types/db";

import { IIDXVersion } from "@/types/iidx/version";
import { SongMaster } from "@/types/songs/master";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { currentSongDefSubquery } from "@/lib/db/shared/songDef";

/** 楽曲マスタのプロセス内キャッシュの有効期間。定義更新（外部の計算ジョブがDBを書く）の反映遅延の上限 */
const SONG_MASTER_TTL_MS = 10 * 60 * 1000;

let songMasterCache: { data: SongMaster; at: number } | null = null;
let songMasterLoading: Promise<SongMaster> | null = null;
const songMasterByVersionCache = new Map<string, { data: SongMaster; at: number }>();

/**
 * `songs` / `songDef` テーブルの楽曲マスタ・現行定義の参照を担当するリポジトリクラス。
 */
class SongMasterRepository {
  /**
   * 現在有効な曲定義（`songDef.isCurrent = 1`）を結合した楽曲マスタを取得する（BPI計算用）。
   * trx 無しの呼び出しはプロセス内で {@link SONG_MASTER_TTL_MS} だけキャッシュする。trx 指定時はロック中の一貫性のため直接読む。
   *
   * @param trx - 呼び出し元のトランザクション（指定時はキャッシュを使わない）
   * @param version - 指定時は、そのバージョンで有効な譜面（`releasedVersion` 以降・`deletedAt` 前）だけに絞る。総合BPIの母数用（INF は絞らない）
   * @returns 楽曲 ID・タイトル・ノーツ数・難易度・皆伝平均・WR スコア・補正係数を含む配列
   */
  async getSongMasterWithDef(
    trx?: Transaction<Database>,
    version?: IIDXVersion,
  ): Promise<SongMaster> {
    if (trx) return await this.querySongMasterWithDef(trx, version);
    if (version) {
      const hit = songMasterByVersionCache.get(version);
      if (hit && Date.now() - hit.at < SONG_MASTER_TTL_MS) return [...hit.data];
      const data = await this.querySongMasterWithDef(db, version);
      songMasterByVersionCache.set(version, { data, at: Date.now() });
      return [...data];
    }

    const now = Date.now();
    if (songMasterCache && now - songMasterCache.at < SONG_MASTER_TTL_MS) {
      return [...songMasterCache.data];
    }
    if (!songMasterLoading) {
      songMasterLoading = this.querySongMasterWithDef(db)
        .then((data) => {
          songMasterCache = { data, at: Date.now() };
          return data;
        })
        .finally(() => {
          songMasterLoading = null;
        });
    }
    return [...(await songMasterLoading)];
  }

  /** 楽曲マスタのプロセス内キャッシュを破棄する（定義更新の即時反映・テスト用） */
  invalidateSongMasterCache(): void {
    songMasterCache = null;
    songMasterByVersionCache.clear();
  }

  private async querySongMasterWithDef(
    executor: Transaction<Database> | typeof db,
    version?: IIDXVersion,
  ): Promise<SongMaster> {
    const targetVersion = version && version !== "INF" ? version : latestVersion;
    let query = executor
      .selectFrom("songs as s")
      .innerJoin("songDef as sd", (join) =>
        join.onRef("sd.songId", "=", "s.songId").on("sd.isCurrent", "=", 1),
      )
      .select([
        "s.songId",
        "s.title",
        "s.notes",
        "s.difficulty",
        "s.difficultyLevel",
        "sd.defId",
        "sd.wrScore",
        "sd.kaidenAvg",
        "sd.coef",
        "sd.mu",
        "sd.sigma",
        "sd.residualVar",
      ])
      .where((eb) =>
        eb.or([
          eb("s.deletedAt", "is", null),
          eb("s.deletedAt", ">", targetVersion),
        ]),
      );
    if (version !== undefined && version !== "INF") {
      query = query.where("s.releasedVersion", "<=", Number(version));
    }
    return (await query.execute()) as SongMaster;
  }

  /**
   * 現行の楽曲（`deletedAt` が未設定または最新バージョンより後）を、現在有効な songDef があれば結合して全件取得する。
   * songDef が無い楽曲も含む（LEFT JOIN）。日次キャッシュの元データ用。
   */
  async getAllSongsWithCurrentDef() {
    return await db
      .selectFrom("songs as s")
      .leftJoin(
        (qb) =>
          qb
            .selectFrom("songDef")
            .select(["songId", "wrScore", "kaidenAvg", "coef", "mu", "sigma", "residualVar"])
            .where("isCurrent", "=", 1)
            .as("def"),
        (join) => join.onRef("def.songId", "=", "s.songId"),
      )
      .select([
        "s.songId",
        "s.title",
        "s.difficulty",
        "s.difficultyLevel",
        "s.notes",
        "def.wrScore",
        "def.kaidenAvg",
        "def.coef",
        "def.mu",
        "def.sigma",
        "def.residualVar",
      ])
      .where((eb) =>
        eb.or([
          eb("s.deletedAt", "is", null),
          eb("s.deletedAt", ">", latestVersion),
        ]),
      )
      .execute();
  }

  /**
   * title + difficulty で楽曲と最新 songDef を取得する（BPI計算用）。
   * 削除済み楽曲は除外。
   */
  async getSongWithDefByTitleDifficulty(title: string, difficulty: string) {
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
        "def.wrScore",
        "def.kaidenAvg",
        "def.coef",
        "def.mu",
        "def.sigma",
        "def.residualVar",
      ])
      .where("s.title", "=", title)
      .where("s.difficulty", "=", difficulty)
      .where((eb) =>
        eb.or([
          eb("s.deletedAt", "is", null),
          eb("s.deletedAt", ">", latestVersion),
        ]),
      )
      .executeTakeFirst();
  }

  /**
   * 指定 songId の楽曲詳細を取得する。
   *
   * @param songId - 楽曲 ID
   * @returns 楽曲詳細、存在しない場合は undefined
   */
  async getSongById(songId: number) {
    return await db
      .selectFrom("songs as s")
      .leftJoin(
        () =>
          currentSongDefSubquery(db)
            .select(["songId", "wrScore", "kaidenAvg"])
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
      ])
      .where("s.songId", "=", songId)
      .executeTakeFirst();
  }

  /**
   * 指定楽曲のタイトル・難易度・難易度レベルのみを取得する（軽量メタ情報）。
   */
  async getTitleDifficultyLevel(songId: number) {
    return await db
      .selectFrom("songs")
      .select(["title", "difficulty", "difficultyLevel", "textage"])
      .where("songId", "=", songId)
      .executeTakeFirst();
  }

  /**
   * 現在有効な曲定義（`songDef.isCurrent = 1`）とタイトル・難易度・ノーツ数を結合して取得する（メトリクス生成用）。
   */
  async getCurrentDefsWithSongInfo() {
    return await db
      .selectFrom("songDef as sd")
      .innerJoin("songs as s", "s.songId", "sd.songId")
      .select([
        "s.title",
        "s.difficulty",
        "s.notes",
        "sd.kaidenAvg",
        "sd.wrScore",
        "sd.coef",
        "sd.mu",
        "sd.sigma",
        "sd.residualVar",
      ])
      .where("sd.isCurrent", "=", 1)
      .execute();
  }

  /**
   * 全楽曲のタイトル・難易度・ノーツ数を取得する（メトリクス生成用）。
   */
  async getAllTitleDifficultyNotes() {
    return await db
      .selectFrom("songs")
      .select(["title", "difficulty", "notes"])
      .execute();
  }

  /**
   * 指定レベルのうち textage の譜面ページがある楽曲（配置スコアの作り直し用）。
   */
  async listTextageCharts(levels: number[]) {
    return await db
      .selectFrom("songs")
      .select(["songId", "title", "difficulty", "difficultyLevel", "notes", "textage"])
      .where("difficultyLevel", "in", levels)
      .where("textage", "is not", null)
      .where("textage", "<>", "")
      .orderBy("songId")
      .execute();
  }

  /**
   * 難易度レベル・難易度表記で絞り込んだ楽曲の総数を返す。
   */
  async getCount(levels: number[], difficulties: string[]): Promise<number> {
    let query = db
      .selectFrom("songs")
      .select((eb) => eb.fn.count("songId").as("count"));

    if (levels.length > 0) query = query.where("difficultyLevel", "in", levels);
    if (difficulties.length > 0)
      query = query.where("difficulty", "in", difficulties);

    const result = await query.executeTakeFirst();
    return Number(result?.count || 0);
  }

  /**
   * 指定バージョン・難易度レベル・難易度表記で絞り込んだ楽曲の title/difficulty ペアを返す。
   */
  async getFilteredTitleDifficultyPairs(
    version: IIDXVersion,
    levels?: number[],
    difficulties?: string[],
  ) {
    const isInf = version === "INF";
    const versionNum = isInf ? null : parseInt(version);

    let query = db
      .selectFrom("songs as m")
      .select(["m.title", "m.difficulty"])
      .$if(!isInf, (qb) =>
        qb
          .where("m.releasedVersion", "<=", versionNum!)
          .where((eb) =>
            eb.or([
              eb("m.deletedAt", "is", null),
              eb("m.deletedAt", ">", version),
            ]),
          ),
      );

    if (levels && levels.length > 0) {
      query = query.where("m.difficultyLevel", "in", levels);
    }
    if (difficulties && difficulties.length > 0) {
      query = query.where("m.difficulty", "in", difficulties);
    }

    return await query.execute();
  }
}

export const songMasterRepo = new SongMasterRepository();
