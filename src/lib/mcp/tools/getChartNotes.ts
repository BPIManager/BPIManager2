import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { CHART_NOTES_MAX_MEASURES, chartNotesSchema } from "@/lib/mcp/schemas";
import { loadSongChart } from "@/lib/tickets/chartSource";
import { chartNotesText } from "@/lib/tickets/hitGuide/chartNotes";
import { songNotFound, textResult } from "./_chart";

export function registerGetChartNotes(server: McpServer) {
  server.registerTool(
    "get_chart_notes",
    {
      title: "譜面の小節ごとのノーツを取得",
      description:
        `1譜面の、指定した小節範囲のノーツを返す（1回に${CHART_NOTES_MAX_MEASURES}小節まで）。` +
        `notesは「位置:鍵盤」を時刻順に並べたもので、位置は4分 = 32・16分 = 8（4/4の1小節 = 128。lengthが小節の長さ）、鍵盤の+は同時押し。例: 「0:7 8:5 16:1+3」。` +
        `鍵盤のCNは押す所だけを載せ、押さえている区間はholdsに入る。bpmはその小節のノーツがある所のBPM。` +
        `patternに配置を指定すると、その配置で降ってくる画面上の鍵盤番号になる。省略時は正規。` +
        `get_hit_patternsのlandmarks・decisiveMeasuresやanalyze_chartのsectionsに出た小節を、実際のノーツで確かめるときに使うこと。譜面全体を取得しようとしないこと。`,
      inputSchema: chartNotesSchema.shape,
    },
    async ({ songId, fromMeasure, toMeasure, pattern }) => {
      if (toMeasure < fromMeasure || toMeasure - fromMeasure >= CHART_NOTES_MAX_MEASURES) {
        return { isError: true, ...textResult(`fromMeasure ≦ toMeasureで、${CHART_NOTES_MAX_MEASURES}小節以内になるように指定してください。`) };
      }
      const song = await songMasterRepo.getSongById(songId);
      if (!song) return songNotFound(songId);
      const chart = await loadSongChart(song);
      if (!chart) return textResult(`${song.title} (${song.difficulty}) の譜面データは読み込めませんでした。`);
      const measures = chartNotesText(chart, fromMeasure, toMeasure, pattern);
      return textResult(JSON.stringify({ songId, title: song.title, difficulty: song.difficulty, pattern: pattern ?? "1234567", measures }));
    },
  );
}
