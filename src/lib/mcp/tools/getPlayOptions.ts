import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { songOptionVotesRepo } from "@/lib/db/domains/songOptionVotes";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { playOptionsSchema } from "@/lib/mcp/schemas";
import { loadSongChart } from "@/lib/tickets/chartSource";
import { chartFigures } from "@/lib/tickets/hitGuide/figures";
import { getOptionReasons } from "@/lib/tickets/optionReasons";
import { FIGURES_NOTE, GAIN_NOTE, songNotFound, textResult } from "./_chart";

/** 返す形の数 */
const FIGURES = 3;

export function registerGetPlayOptions(server: McpServer) {
  server.registerTool(
    "get_play_options",
    {
      title: "譜面のおすすめ配置オプションを取得",
      description:
        `1譜面について、おすすめの配置オプション（recommended）と、すすめる順（order）、その根拠の数字を返す。` +
        `regular・mirrorは正規とMIRRORの良さ、rRandomはR-RANDOMで出る12通りの当たり率（hitPercent）・ハズレ率（missPercent、下位20%）・exGainの平均と最大、randomはRANDOMの当たり率とハズレ率。` +
        `sRandomTierはS-RANDOM向きの譜面だけに付く難しさ（S・A・B・C・Dの順に難しい。向かない譜面はnull）。upvotesはユーザーの高評価の数（0件のオプションは含まない）。` +
        `${FIGURES_NOTE}figuresがnullなら譜面データを読めていないので、譜面の形を推測で説明しないこと。` +
        `${GAIN_NOTE}理由を説明するときは、返ってきた数字だけを根拠にすること。` +
        `「この曲は何のオプションがいい?」のような質問に使うこと。当たり配置と見分け方はget_hit_patternsで取得する（R-RANDOMがおすすめなら、そのrRandomから案内すること）。`,
      inputSchema: playOptionsSchema.shape,
    },
    async ({ songId, side }) => {
      const song = await songMasterRepo.getSongById(songId);
      if (!song) return songNotFound(songId);
      const [reasons, votes] = await Promise.all([getOptionReasons(songId, song, side), songOptionVotesRepo.getCounts(songId, null)]);
      if (!reasons) return textResult(`${song.title} (${song.difficulty}) の当たり配置のデータはまだありません。`);
      const chart = await loadSongChart(song);
      const figures = chart && chartFigures(chart, side, FIGURES);
      const upvotes = Object.fromEntries(votes.filter((v) => v.side === side).map((v) => [v.option, v.count]));
      return textResult(JSON.stringify({ songId, title: song.title, difficulty: song.difficulty, difficultyLevel: song.difficultyLevel, side, ...reasons, figures, upvotes }));
    },
  );
}
