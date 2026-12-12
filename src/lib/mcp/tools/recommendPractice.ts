import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { findPracticeSongs } from "@/lib/songElements/practice";
import { SONG_ELEMENTS } from "@/constants/iidx/songElements";
import { recommendPracticeSchema } from "@/lib/mcp/schemas";
import { topPercent } from "@/utils/songs/chartElements";

/** ☆10 を含むときに添える注記 */
export const NO_SCORE_BASIS_NOTE = "hasScoreBasisがfalseの譜面（☆10）はBPIの対象外で、スコアによる裏付けがなく、譜面の要素だけで選んでいます。";

export function registerRecommendPractice(server: McpServer) {
  server.registerTool(
    "recommend_practice",
    {
      title: "要素ごとの練習曲を取得",
      description:
        `練習したい要素を指定して、その要素に絞られていて練習に向く譜面を、向いている順に返す（ほかの要素が難しすぎる譜面は後ろになる）。` +
        `elementに指定できる値: ${SONG_ELEMENTS.map((e) => `${e}(${ELEMENT_LABELS[e]})`).join(", ")}。` +
        `levelsは難易度レベル（10〜12、複合可）。既定は☆12より易しい10と11。` +
        `topPercentはその要素の強さが「☆12の全譜面の中で上位何%か」（小さいほど強い）、isMainはその譜面の主な要素かどうか、sectionsは強い小節の範囲。` +
        `songIdはBPI対象の譜面（☆11・12）のもので、analyze_chart・get_song_rivalsにそのまま使える（☆10はnull）。` +
        `どのレベルも譜面の要素だけで選んでいる。☆10はBPIの対象外のため、スコア（BPI・予想スコア）による裏付けがない（hasScoreBasis: false）。` +
        `「縦連の練習曲を教えて」のような質問に使うこと。`,
      inputSchema: recommendPracticeSchema.shape,
    },
    async ({ element, levels, limit }) => {
      const songs = await findPracticeSongs(element, levels.map(Number), limit);
      const items = songs.map((s) => ({
        songId: s.bpiSongId,
        title: s.title,
        difficulty: s.difficulty,
        difficultyLevel: s.difficultyLevel,
        hasScoreBasis: s.bpiSongId !== null,
        topPercent: topPercent(s.strength),
        isMain: s.isMain,
        sections: s.sections.map(({ from, to }) => ({ from, to })),
      }));
      const note = items.some((s) => !s.hasScoreBasis) ? NO_SCORE_BASIS_NOTE : "";
      return {
        content: [
          { type: "text", text: `${ELEMENT_LABELS[element]}が強い譜面を${items.length}件返却しました。${note}` },
          { type: "text", text: JSON.stringify(items) },
        ],
      };
    },
  );
}
