import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import { PRACTICE_ELEMENTS } from "@/constants/iidx/practice";
import { recommendPracticeSchema } from "@/lib/mcp/schemas";
import { topPercent } from "@/utils/songs/chartElements";

export function registerRecommendPractice(server: McpServer) {
  server.registerTool(
    "recommend_practice",
    {
      title: "要素ごとの練習曲を取得",
      description:
        `練習したい要素を指定して、その要素が強い譜面を強い順に返す。` +
        `elementに指定できる値: ${PRACTICE_ELEMENTS.map((e) => `${e}(${ELEMENT_LABELS[e]})`).join(", ")}。` +
        `levelsは難易度レベル（10〜12、複合可）。既定は☆12より易しい10と11。` +
        `topPercentはその要素の強さが「☆12の全譜面の中で上位何%か」（小さいほど強い）、isMainはその譜面の主な要素かどうか、sectionsは強い小節の範囲。` +
        `songIdはBPI対象の譜面（☆11・12）のもので、analyze_chart・get_song_rivalsにそのまま使える（☆10はnull）。` +
        `「縦連の練習曲を教えて」のような質問に使うこと。`,
      inputSchema: recommendPracticeSchema.shape,
    },
    async ({ element, levels, limit }) => {
      const songs = await songElementsRepo.getPracticeSongs({ element, levels: levels.map(Number), limit });
      const items = songs.map((s) => ({
        songId: s.bpiSongId,
        title: s.title,
        difficulty: s.difficulty,
        difficultyLevel: s.difficultyLevel,
        topPercent: topPercent(s.strength),
        isMain: s.isMain,
        sections: s.sections.map(({ from, to }) => ({ from, to })),
      }));
      return {
        content: [
          { type: "text", text: `${ELEMENT_LABELS[element]}が強い譜面を${items.length}件返却しました。` },
          { type: "text", text: JSON.stringify(items) },
        ],
      };
    },
  );
}
