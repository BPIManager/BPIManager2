import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ELEMENT_LABELS } from "@bpim/chart-detect";
import { songElementsRepo } from "@/lib/db/aggregates/songElements";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { analyzeChartSchema } from "@/lib/mcp/schemas";
import { topPercent } from "@/utils/songs/chartElements";

export function registerAnalyzeChart(server: McpServer) {
  server.registerTool(
    "analyze_chart",
    {
      title: "譜面の要素（皿・縦連・同時押し等）を取得",
      description:
        `1譜面について、どの要素（物量・高速乱打・中速乱打・同時押し・皿・縦連・軸・トリル・階段・CN・ズレ・ハネ・ソフラン等）がどれだけ強いか、どの小節で強いかを返す。` +
        `mainElementsはその譜面の主な要素（最大3つ、無いこともある）。elementsは全要素で、` +
        `topPercent（強い8小節の平均）とaverageTopPercent（曲全体の平均）は「☆12の全譜面の中で上位何%か」（小さいほど強い）、` +
        `strongMeasuresPercentは強い小節の割合、sectionsは強い小節の範囲。` +
        `譜面（正規配置）だけから求めた値で、プレイヤーのスコアや配置オプションは反映していない。` +
        `「この曲はどんな譜面?」「どこが難しい?」のような質問に使うこと。`,
      inputSchema: analyzeChartSchema.shape,
    },
    async ({ songId }) => {
      const [song, rows] = await Promise.all([songMasterRepo.getSongById(songId), songElementsRepo.getElements(songId)]);
      if (!song) return { isError: true, content: [{ type: "text", text: `songId ${songId} の楽曲が見つかりません。search_songsで検索してください。` }] };
      if (rows.length === 0) return { content: [{ type: "text", text: `${song.title} (${song.difficulty}) の譜面はまだ解析されていません。` }] };
      const result = {
        songId,
        title: song.title,
        difficulty: song.difficulty,
        difficultyLevel: song.difficultyLevel,
        mainElements: rows.filter((r) => r.isMain).map((r) => ELEMENT_LABELS[r.element]),
        elements: rows.map((r) => ({
          id: r.element,
          name: ELEMENT_LABELS[r.element],
          topPercent: topPercent(r.strength),
          averageTopPercent: topPercent(r.average),
          strongMeasuresPercent: Math.round(r.share * 100),
          sections: r.sections.map(({ from, to }) => ({ from, to })),
        })),
      };
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
}
