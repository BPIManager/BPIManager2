import type { IIDXVersion } from "@/types/iidx/version";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { v4 as uuidv4 } from "uuid";
import { latestScoresRepo } from "@/lib/db/domains/scores/latest";
import { allScoresRepo } from "@/lib/db/domains/allScores";
import { logTotalBpiRepo } from "@/lib/db/domains/logs/totalBpi";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { allSongsRepo } from "@/lib/db/domains/allSongs";
import { saveImportResults } from "@/lib/db/orchestrators/bpiImport";
import { withUserWriteLock } from "@/lib/db/orchestrators/userWriteTransaction";
import { BpiCalculator } from "@/lib/bpi";
import { isScoreImproved, mergeBestScore } from "@/lib/scores/evaluateImprovement";
import { NewAllScores, NewScore } from "@/types/db";
import type { IBpiScoreObservation } from "@/types/songs/bpi";
import { updateMyScoreSchema } from "@/lib/mcp/schemas";

export function registerUpdateMyScore(server: McpServer, userId: string) {
  server.registerTool(
    "update_my_score",
    {
      title: "自分のスコア・クリアランプを更新",
      description:
        `認証済みユーザー自身の、指定songId楽曲のスコア・クリアランプを更新する。` +
        `songIdはsearch_songsで取得したものを使うこと。対象はscores/songDefドメイン（level 11/12等、` +
        `現在BPI定義のある楽曲）のみで、search_songsで見つからないレベル10以下の楽曲は更新できない。` +
        `同じ楽曲が全難易度履歴(allScores)側にも存在する場合は、そちらも合わせて更新される。` +
        `既存の自己ベスト（EXスコア・クリアランプ・ミスカウント）のいずれも上回らない場合は書き込みを行わず、` +
        `「更新なし」を返す（誤って過去の記録で上書きしてしまう事故を防ぐため）。`,
      inputSchema: updateMyScoreSchema.shape,
    },
    async ({ songId, version, exScore, clearState, missCount }) => {
      // 読み取りから保存までを、ユーザーの書き込みロックを取った1つのトランザクションで行う
      return await withUserWriteLock(userId, async (trx) => {
      const [bpiSongMaster, allLevelMaster, currentScores, currentAllScores, lastLog] =
        await Promise.all([
          songMasterRepo.getSongMasterWithDef(trx, version as IIDXVersion),
          allSongsRepo.getAllLevelMaster(trx, version),
          latestScoresRepo.getLatestScores(userId, version, trx),
          allScoresRepo.getLatestAllScores(userId, version, trx),
          logTotalBpiRepo.getLatestTotalBpi(userId, version, trx),
        ]);

      const song = bpiSongMaster.find((s) => s.songId === songId);
      if (!song) {
        return {
          content: [
            {
              type: "text",
              text:
                `songId=${songId} は現在BPI定義のある楽曲として見つかりませんでした。` +
                `search_songsで取得したsongIdでも、songDefが存在しない楽曲（BPI計算対象外の難易度など）は更新できません。`,
            },
          ],
        };
      }

      if (exScore > song.notes * 2) {
        return {
          content: [
            {
              type: "text",
              text: `exScore=${exScore}はこの楽曲の理論上の最大値（notes=${song.notes} × 2 = ${song.notes * 2}）を超えています。更新しませんでした。`,
            },
          ],
        };
      }

      const current = currentScores.find((s) => s.songId === songId);
      const improved = isScoreImproved({ exScore, clearState, missCount }, current);

      if (!improved) {
        return {
          content: [
            {
              type: "text",
              text:
                `更新しませんでした。現在の記録（exScore=${current?.exScore ?? "未プレイ"}, ` +
                `clearState=${current?.clearState ?? "NO PLAY"}, missCount=${current?.missCount ?? "-"}）` +
                `の方が良いか同等です。`,
            },
          ],
        };
      }

      // 良くなった項目だけを反映し、そうでない項目（EX・ランプ・ミスカウント）は自己ベストを残す
      const saved = mergeBestScore({ exScore, clearState, missCount }, current);
      const bpi = BpiCalculator.calc(saved.exScore, song);
      const batchId = uuidv4();
      const lastPlayed = new Date();
      const scoreUpdates: NewScore[] = [
        {
          userId,
          songId: song.songId,
          definitionId: song.defId,
          exScore: saved.exScore,
          bpi,
          clearState: saved.clearState,
          missCount: saved.missCount,
          lastPlayed,
          version,
          batchId,
        },
      ];

      // songs と allSongs の両方に同じ楽曲がある場合、allScores 側も独立に改善判定して書き込む（CSV の scores/bulk.ts と同じ二重書き込み）。
      const allSong = allLevelMaster.find(
        (s) => s.title === song.title && s.difficulty === song.difficulty,
      );
      const allScoreUpdates: NewAllScores[] = [];
      if (allSong) {
        const currentAllScore = currentAllScores.find(
          (s) => s.songId === allSong.songId,
        );
        const allImproved = isScoreImproved(
          { exScore, clearState, missCount },
          currentAllScore,
        );

        if (allImproved) {
          const allSaved = mergeBestScore(
            { exScore, clearState, missCount },
            currentAllScore,
          );
          allScoreUpdates.push({
            userId,
            songId: allSong.songId,
            definitionId: null,
            exScore: allSaved.exScore,
            bpi: BpiCalculator.calc(allSaved.exScore, song),
            clearState: allSaved.clearState,
            missCount: allSaved.missCount,
            lastPlayed,
            version,
            batchId,
          } as NewAllScores);
        }
      }

      const twelves = bpiSongMaster.filter((s) => s.difficultyLevel === 12);
      const currentExScoreMap = new Map(
        currentScores.map((s) => [s.songId, s.exScore]),
      );
      const observations: IBpiScoreObservation[] = bpiSongMaster.flatMap(
        (s) => {
          const ex =
            s.songId === song.songId ? saved.exScore : currentExScoreMap.get(s.songId);
          return ex != null ? [{ songId: s.songId, notes: s.notes, exScore: ex }] : [];
        },
      );
      const newTotalBpi = BpiCalculator.calculateTotalBPI(observations, twelves);

      const { totalBpi: savedTotalBpi } = await saveImportResults({
        userId,
        version,
        batchId,
        scoreUpdates,
        allScoreUpdates,
        newTotalBpi,
      }, trx);

      const previousTotalBpi = lastLog?.totalBpi ?? -15;

      return {
        content: [
          {
            type: "text",
            text:
              `更新しました。${song.title} [${song.difficulty}] exScore=${saved.exScore}, ` +
              `clearState=${saved.clearState}, bpi=${bpi ?? "計算不可"}。` +
              `総合BPI: ${previousTotalBpi} → ${savedTotalBpi}` +
              (allScoreUpdates.length > 0
                ? "（全難易度履歴も合わせて更新しました）"
                : ""),
          },
        ],
      };
      });
    },
  );
}
