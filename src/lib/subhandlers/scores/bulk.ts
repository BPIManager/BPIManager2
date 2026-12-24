import type { IIDXVersion } from "@/types/iidx/version";
import { v4 as uuidv4 } from "uuid";
import dayjs from "@/lib/dayjs";
import { latestScoresRepo } from "@/lib/db/domains/scores/latest";
import { allScoresRepo } from "@/lib/db/domains/allScores";
import { logTotalBpiRepo } from "@/lib/db/domains/logs/totalBpi";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { unmatchedImportSongsRepo } from "@/lib/db/domains/unmatchedImportSongs";
import { saveImportResults, type SamePlayMerge } from "@/lib/db/orchestrators/bpiImport";
import { isSameManualPlay } from "@/lib/scores/sameManualPlay";
import { withUserWriteLock } from "@/lib/db/orchestrators/userWriteTransaction";
import { BpiCalculator } from "@/lib/bpi";
import { isScoreImproved } from "@/lib/scores/evaluateImprovement";
import { scoresBulkBodySchema } from "@/schemas/scores/bulk";
import { toErrorMessage, type HandleOutcome } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import { invalidBody } from "@/middlewares/api/validationError";
import type { AuthenticatedNextApiRequest } from "@/middlewares/api/withAuth";
import type { NewScore, NewAllScores } from "@/types/db";
import type { IBpiScoreObservation } from "@/types/songs/bpi";
export async function handleScoresBulk(
  req: AuthenticatedNextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const viewerId = req.authUid;
  const base = { targetUserId: viewerId, viewerId };

  const parsed = scoresBulkBodySchema.safeParse(req.body);
  if (!parsed.success) {
    return {
      result: invalidBody(parsed.error, scoresBulkBodySchema),
      ...base,
    };
  }

  const { version, csvRows } = parsed.data;
  const userId = viewerId;
  const batchId = uuidv4();
  let unmatched: { title: string; difficulty: string }[] = [];

  try {
    // 読み取りから保存までを、ユーザーの書き込みロックを取った1つのトランザクションで行う。
    // ロック取得後に読むため、並行する保存（手動・MCP・インポート）の結果を必ず基準にできる
    const outcome = await withUserWriteLock(userId, async (trx) => {
    const [
      bpiSongMaster,
      allLevelMaster,
      existingBpiScores,
      existingAllScores,
      lastLog,
    ] = await Promise.all([
      songMasterRepo.getSongMasterWithDef(trx, version as IIDXVersion),
      allSongsRepo.getAllLevelMaster(trx, version),
      latestScoresRepo.getLatestScores(userId, version, trx),
      allScoresRepo.getLatestAllScores(userId, version, trx),
      logTotalBpiRepo.getLatestTotalBpi(userId, version, trx),
    ]);

    const bpiMasterMap = new Map(
      bpiSongMaster.map((s) => [`${s.title}_${s.difficulty}`, s]),
    );
    const allMasterMap = new Map(
      allLevelMaster.map((s) => [`${s.title}_${s.difficulty}`, s]),
    );

    const bpiScoreMap = new Map(existingBpiScores.map((s) => [s.songId, s]));
    const allScoreMap = new Map(existingAllScores.map((s) => [s.songId, s]));

    const scoreUpdates: NewScore[] = [];
    const allScoreUpdates: NewAllScores[] = [];
    // 同じプレーの手動登録（BPIM2 Camera を含む）の記録は、新しい記録を作らず、ミスカウント・ランプを CSV の値で更新する（#711）
    const scoreMerges: SamePlayMerge[] = [];
    const allScoreMerges: SamePlayMerge[] = [];
    const notFound: { title: string; difficulty: string }[] = [];
    const invalidScore: { title: string; difficulty: string; exScore: number }[] =
      [];
    unmatched = notFound;
    const previousTotalBpi = lastLog?.totalBpi ?? -15;

    const lastPlayedDate = (dateStr: string | null) =>
      dateStr && dayjs(dateStr).isValid()
        ? dayjs.tz(dateStr).utc().toDate()
        : new Date();

    //全データ
    for (const row of csvRows) {
      const song = allMasterMap.get(`${row.title}_${row.difficulty}`);

      if (!song) {
        notFound.push({ title: row.title, difficulty: row.difficulty });
        continue;
      }

      if (row.exScore > song.notes * 2) {
        invalidScore.push({
          title: row.title,
          difficulty: row.difficulty,
          exScore: row.exScore,
        });
        continue;
      }

      const current = allScoreMap.get(song.songId);
      if (isScoreImproved(row, current)) {
        if (current && isSameManualPlay(current, row)) {
          allScoreMerges.push({ logId: current.logId, clearState: row.clearState, missCount: row.missCount ?? null, lastPlayed: lastPlayedDate(row.lastPlayed) });
          continue;
        }
        const bpiTarget = bpiMasterMap.get(`${row.title}_${row.difficulty}`);
        const bpiValue = bpiTarget
          ? BpiCalculator.calc(row.exScore, bpiTarget)
          : null;

        allScoreUpdates.push({
          userId,
          songId: song.songId,
          definitionId: null,
          exScore: row.exScore,
          bpi: bpiValue,
          clearState: row.clearState,
          missCount: row.missCount ?? null,
          lastPlayed: lastPlayedDate(row.lastPlayed),
          version,
          batchId,
        } as NewAllScores);
      }
    }

    // 11,12のみ
    for (const row of csvRows) {
      const song = bpiMasterMap.get(`${row.title}_${row.difficulty}`);
      if (!song) continue;
      if (row.exScore > song.notes * 2) continue;

      const current = bpiScoreMap.get(song.songId);
      if (isScoreImproved(row, current)) {
        if (current && isSameManualPlay(current, row)) {
          scoreMerges.push({ logId: current.logId, clearState: row.clearState, missCount: row.missCount ?? null, lastPlayed: lastPlayedDate(row.lastPlayed) });
          continue;
        }
        scoreUpdates.push({
          userId,
          songId: song.songId,
          definitionId: song.defId,
          exScore: row.exScore,
          bpi: BpiCalculator.calc(row.exScore, song),
          clearState: row.clearState,
          missCount: row.missCount ?? null,
          lastPlayed: lastPlayedDate(row.lastPlayed),
          version,
          batchId,
        } as NewScore);
      }
    }

    const twelves = bpiSongMaster.filter((s) => s.difficultyLevel === 12);
    const updatedExScoreMap = new Map(
      scoreUpdates.map((s) => [s.songId, s.exScore]),
    );

    // 総合BPI(V2)は実測観測（songId+exScore）から潜在スキルを推定するため、曲マスタ全体で songId ごとの今回更新後のベスト EX を突き合わせる（更新分優先）。
    const observations: IBpiScoreObservation[] = bpiSongMaster.flatMap(
      (song) => {
        const exScore =
          updatedExScoreMap.get(song.songId) ??
          bpiScoreMap.get(song.songId)?.exScore;
        return exScore != null
          ? [{ songId: song.songId, notes: song.notes, exScore }]
          : [];
      });

    const newTotalBpi = BpiCalculator.calculateTotalBPI(observations, twelves);

    const { totalBpi: savedTotalBpi } = await saveImportResults({
      userId,
      version,
      batchId,
      scoreUpdates,
      allScoreUpdates,
      newTotalBpi,
      scoreMerges,
      allScoreMerges,
    }, trx);

    return {
      result: ok({
        success: true,
        batchId,
        updatedAllCount: allScoreUpdates.length,
        updatedBpiCount: scoreUpdates.length,
        // 同じプレーの手動登録の記録を、その場で更新した件数
        mergedAllCount: allScoreMerges.length,
        mergedBpiCount: scoreMerges.length,
        previousTotalBpi,
        newTotalBpi: savedTotalBpi,
        details: { notFound, invalidScore },
      }),
      ...base,
    };
    });

    await recordUnmatchedSongs(unmatched);
    return outcome;
  } catch (error: unknown) {
    return { result: err(500, toErrorMessage(error)), ...base };
  }
}

const MAX_RECORDED_UNMATCHED = 500;

// 集計用の付随処理のため、失敗してもインポート結果には影響させない
async function recordUnmatchedSongs(
  songs: { title: string; difficulty: string }[],
) {
  try {
    await unmatchedImportSongsRepo.recordMany(songs, MAX_RECORDED_UNMATCHED);
  } catch (error: unknown) {
    console.error("Failed to record unmatched import songs:", error);
  }
}

/** POST /users/[userId]/scores/transfer （本人のみ、withAuth） */
