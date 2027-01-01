import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { CHART_IMAGE_MAX_MEASURES, chartImageSchema } from "@/lib/mcp/schemas";
import { loadSongChart } from "@/lib/tickets/chartSource";
import { renderChartPng } from "@/lib/tickets/hitGuide/chartImage";
import { buildTextageUrl } from "@/utils/songs/links";
import { patternOf } from "@/utils/songs/laneLayout";
import { chartPageUrl, songNotFound, textResult } from "./_chart";

export function registerShowChartImage(server: McpServer) {
  server.registerTool(
    "show_chart_image",
    {
      title: "譜面の画像を取得",
      description:
        `1譜面の小節範囲を描いた画像（PNG）を返す。各範囲は下から上へ続く1本の譜面で、patternsの配置が横に並ぶ（同じ高さが同じ音）。左の数字は小節番号、灰色の太い縦線は左右の手の分かれ目、皿は1Pが左・2Pが右。` +
        `ノーツの数字は正規での鍵盤番号なので、配置が変わってもどの音かを追える。` +
        `当たりの見分け方を見せるときは、判別箇所の小節だけを切り出さず、1枚に「判別箇所」（手前の2〜3小節から）と「難所」（get_hit_patternsのdecisiveMeasuresで一番差がつく小節）の両方を入れ、` +
        `patternsに正規・当たり（hitShapesのexample）・外れ（worstShapeのexample）を並べ、どちらの範囲でも見るべき鍵盤をhighlightKeysで示すこと。` +
        `画像がユーザーに表示されるかはアプリによるので、どこを見てどう判断するかを文章でも必ず伝え、一緒に返すBPIM2の譜面ページのリンク（同じ所を目立たせて、曲全体を見られる）も案内すること。`,
      inputSchema: chartImageSchema.shape,
    },
    async ({ songId, side, ranges, patterns }) => {
      if (ranges.some((r) => r.to < r.from || r.to - r.from >= CHART_IMAGE_MAX_MEASURES)) {
        return { isError: true, ...textResult(`それぞれの範囲は、from ≦ toで${CHART_IMAGE_MAX_MEASURES}小節以内になるように指定してください。`) };
      }
      const song = await songMasterRepo.getSongById(songId);
      if (!song) return songNotFound(songId);
      const chart = await loadSongChart(song);
      if (!chart) return textResult(`${song.title} (${song.difficulty}) の譜面データは読み込めませんでした。`);
      const exists = (r: { from: number; to: number }) => Array.from({ length: r.to - r.from + 1 }, (_, i) => r.from + i).every((m) => m in chart.measureLens);
      if (!ranges.every(exists)) return { isError: true, ...textResult("指定した範囲に、この譜面にない小節が含まれています。") };
      const png = renderChartPng(chart, { side, ranges: ranges.map(({ label, from, to, highlightKeys }) => ({ label, from, to, highlight: highlightKeys })), patterns });
      const marks = ranges.map(({ kind, from, to, highlightKeys }) => ({ kind, from, to, keys: highlightKeys }));
      const links = patterns
        .flatMap(({ label, pattern }) => [
          `${label} ${pattern}`,
          `  BPIM2（同じ所を目立たせた譜面全体）: ${chartPageUrl(songId, { pattern: patternOf(pattern, side), side, marks })}`,
          `  textage: ${buildTextageUrl(song.textage, side === "1P" ? 1 : 2, pattern)}`,
        ])
        .join("\n");
      return {
        content: [
          { type: "image", data: png.toString("base64"), mimeType: "image/png" },
          { type: "text", text: `${song.title} (${song.difficulty}) ${side}\n${links}` },
        ],
      };
    },
  );
}
