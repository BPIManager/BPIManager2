import { ALL_DIFFICULTIES } from "@/constants/iidx/songLevels";
import { db } from "@/lib/db";
import { INFINITAS_VERSION } from "@/constants/iidx/iidxVersions";
import { AllDifficulties } from "@/types/songs/allSongs";
import { SongWithScore } from "@/types/songs/score";
import { latestLogIdPerSongSubquery } from "@/lib/db/shared/latestScore/perSong";

/**
 * 全難易度スコアの一覧（フィルタ・ページング付き）を担当するリポジトリクラス。
 */
class AllScoresListRepository {
  /**
   * 全難易度の楽曲一覧をユーザーの最新スコアと結合して取得する。検索・レベル・難易度・クリア状態で絞り込み、sortKey と sortOrder でソートする。
   *
   * @param userId - ユーザー ID
   * @param params.search - タイトルの部分一致検索文字列
   * @param params.levels - カンマ区切りの難易度レベル（例: 11,12）
   * @param params.difficulties - カンマ区切りの難易度文字列（例: ANOTHER,HYPER）
   * @param params.clearStates - カンマ区切りのクリア種別（例: CLEAR,HARD CLEAR）
   * @param params.sortKey - ソートキー（level | title | exScore | updatedAt | clearState）
   * @param params.sortOrder - ソート方向（asc | desc）
   * @param params.version - 対象バージョン（省略時は全バージョン中の最新スコア）
   * @returns スコア情報付きの楽曲リスト
   */
  async getAllScoresList(
    userId: string,
    params: {
      search: string;
      levels: string;
      difficulties: string;
      clearStates: string;
      sortKey: string;
      sortOrder: string;
      version?: string;
    },
  ) {
    const {
      search,
      levels,
      difficulties,
      clearStates,
      sortKey = "level",
      sortOrder = "desc",
      version,
    } = params;

    let query = db
      .selectFrom("allSongs as s")
      .innerJoin(
        latestLogIdPerSongSubquery(db, {
          table: "allScores",
          userId,
          version,
        }).as("latest"),
        (join) => join.onRef("latest.songId", "=", "s.songId"),
      )
      .innerJoin("allScores as a", (join) =>
        join
          .onRef("a.songId", "=", "s.songId")
          .on("a.userId", "=", userId)
          .onRef("a.logId", "=", "latest.maxLogId"),
      )
      .select([
        "s.songId",
        "s.title",
        "s.notes",
        "s.bpm",
        "s.difficulty",
        "s.difficultyLevel",
        "s.releasedVersion",
        "a.logId",
        "a.exScore",
        "a.clearState",
        "a.missCount",
        "a.useOption",
        "a.lastPlayed",
      ])
      .where((eb) => eb.or([eb("s.deletedAt", "is", null)]))
      .$if(version !== INFINITAS_VERSION, (qb) =>
        qb.where("s.isInfinitasOnly", "=", 0),
      );

    if (search && typeof search === "string" && search.trim()) {
      query = query.where("s.title", "like", `%${search.trim()}%`);
    }

    if (levels && typeof levels === "string") {
      const levelArray = levels.split(",").map(Number).filter(Boolean);
      if (levelArray.length > 0) {
        query = query.where("s.difficultyLevel", "in", levelArray);
      }
    }

    if (difficulties && typeof difficulties === "string") {
      const typedDiffArray = difficulties
        .split(",")
        .filter((d): d is AllDifficulties =>
          ALL_DIFFICULTIES.includes(d as AllDifficulties),
        );
      if (typedDiffArray.length > 0) {
        query = query.where("s.difficulty", "in", typedDiffArray);
      }
    }

    if (clearStates && typeof clearStates === "string") {
      const stateArray = clearStates.split(",").filter(Boolean);
      if (stateArray.length > 0) {
        query = query.where("a.clearState", "in", stateArray);
      }
    }

    const order = sortOrder === "asc" ? "asc" : "desc";
    switch (sortKey) {
      case "title":
        query = query.orderBy("s.title", "asc");
        break;
      case "exScore":
        query = query.orderBy("a.exScore", order);
        break;
      case "updatedAt":
        query = query.orderBy("a.lastPlayed", order);
        break;
      case "clearState":
        query = query.orderBy("a.clearState", order);
        break;
      case "level":
      default:
        query = query
          .orderBy("s.difficultyLevel", order)
          .orderBy("s.title", "asc");
        break;
    }

    const rows = await query.execute();

    const results: SongWithScore[] = rows.map((r) => ({
      songId: r.songId,
      title: r.title,
      notes: r.notes,
      bpm: r.bpm ?? null,
      difficulty: r.difficulty as AllDifficulties,
      difficultyLevel: r.difficultyLevel,
      // allSongs.releasedVersion は DB 上 varchar のため、フロントの数値配列との完全一致フィルタに合わせて Number へキャストする。
      releasedVersion: r.releasedVersion ? Number(r.releasedVersion) : null,
      logId: r.logId ?? null,
      exScore: r.exScore ?? null,
      clearState: r.clearState ?? null,
      missCount: r.missCount ?? null,
      useOption: r.useOption ?? null,
      scoreAt: r.lastPlayed ?? null,
      kaidenAvg: null,
      wrScore: null,
    }));

    return results;
  }
}

export const allScoresListRepo = new AllScoresListRepository();
