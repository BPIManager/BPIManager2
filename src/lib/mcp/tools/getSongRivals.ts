import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { latestScoresRepo } from "@/lib/db/domains/scores/latest";
import { rivalAggregateRepo } from "@/lib/db/aggregates/rivalScores/aggregate";
import { songRivalsSchema } from "@/lib/mcp/schemas";

export function registerGetSongRivals(server: McpServer, userId: string) {
  server.registerTool(
    "get_song_rivals",
    {
      title: "特定楽曲の自分とライバルのスコアを比較取得",
      description:
        `指定した1曲について、自分の現在のスコアと、フォロー中ライバル（公開プロフィール、または閲覧を承認された非公開プロフィール）` +
        `全員の現在のスコアを一覧で取得する。songIdはsearch_songsで取得すること。` +
        `「この曲で自分は何位？」「この曲、○○さんに勝ってる？」のような特定曲の比較質問に使うこと。`,
      inputSchema: songRivalsSchema.shape,
    },
    async ({ songId, version }) => {
      const [song, myScore, rivals] = await Promise.all([
        songMasterRepo.getSongById(songId),
        latestScoresRepo.getLatestScoreForSong(userId, songId, version),
        rivalAggregateRepo.getFollowedScoresForSong({
          viewerId: userId,
          songId,
          version,
        }),
      ]);

      if (!song) {
        return {
          content: [
            {
              type: "text",
              text: `songId=${songId} の楽曲が見つかりませんでした。search_songsで取得したsongIdを指定してください。`,
            },
          ],
        };
      }

      const notice = `${song.title} [${song.difficulty}] の自分とライバル（フォロー中で閲覧できるユーザー）${rivals.length}人分のスコアを返却しました。`;

      return {
        content: [
          { type: "text", text: notice },
          {
            type: "text",
            text: JSON.stringify({
              song: {
                songId: song.songId,
                title: song.title,
                difficulty: song.difficulty,
                difficultyLevel: song.difficultyLevel,
                notes: song.notes,
                wrScore: song.wrScore,
                kaidenAvg: song.kaidenAvg,
              },
              me: myScore
                ? {
                    exScore: myScore.exScore,
                    bpi: myScore.bpi,
                    clearState: myScore.clearState,
                    missCount: myScore.missCount,
                    lastPlayed: myScore.lastPlayed,
                  }
                : null,
              rivals: rivals.map((r) => ({
                userId: r.userId,
                userName: r.userName,
                exScore: r.exScore,
                bpi: r.bpi,
                clearState: r.clearState,
                lastPlayed: r.lastPlayed,
              })),
            }),
          },
        ],
      };
    },
  );
}
