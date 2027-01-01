import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { findSongsByOptionSchema } from "@/lib/mcp/schemas";
import { findSongsByOption } from "@/lib/tickets/optionReasons";
import type { PlayOption } from "@/types/songs/playOptions";
import { GAIN_NOTE } from "./_chart";

const S_RANDOM_NOTE =
  "S-RANDOMは、細かい打鍵（16分でBPM147より速いもの）と皿が少なく、一定のリズムで押し続けられる譜面だけを選んだもの。スコアが伸びるかは検証していない。並びが1つに決まらないので、ほかのオプションの当たり率とは比べられない。";

const ORDER_NOTES: Record<PlayOption, string> = {
  正規: "正規のexGainが大きい順。",
  MIRROR: "MIRRORのexGainが大きい順。",
  "R-RANDOM": "R-RANDOMの当たり率（rRandom.hitPercent）が高い順。RANDOMの当たり率は常に10%。",
  RANDOM: "正規・MIRRORのままだと損が大きい順（2つのうち良いほうのexGainが低い順）。",
  "S-RANDOM": `S-RANDOMにしたときに易しい順（sRandomTierはS・A・B・C・Dの順に難しい）。${S_RANDOM_NOTE}`,
};

export function registerFindSongsByOption(server: McpServer) {
  server.registerTool(
    "find_songs_by_option",
    {
      title: "配置オプションがおすすめの譜面を取得",
      description:
        `配置オプション（正規・MIRROR・R-RANDOM・RANDOM・S-RANDOM）を指定して、そのオプションがおすすめの☆11・12の譜面を、使う意味が大きい順に返す。` +
        `各譜面に根拠の数字が付く: regular・mirrorは正規とMIRRORの良さ、rRandomはR-RANDOMで出る12通りの当たり率（hitPercent）・ハズレ率（missPercent、下位20%）・exGainの平均と最大、randomはRANDOMの当たり率とハズレ率。` +
        `${GAIN_NOTE}おすすめは、正規・MIRRORの配置と、R-RANDOM・RANDOMを3回引いた中で最良の配置を比べて決めている。` +
        `理由を説明するときは、返ってきた数字だけを根拠にすること。譜面のどんな形が理由かまで説明するときは、その曲をget_play_optionsで調べること。「R乱がいい曲は?」「スパ乱向きの曲は?」のような質問に使うこと。`,
      inputSchema: findSongsByOptionSchema.shape,
    },
    async ({ option, side, levels, limit }) => {
      const songs = await findSongsByOption(option, side, levels.map(Number));
      const items = songs.slice(0, limit);
      return {
        content: [
          { type: "text", text: `${side}で${option}がおすすめの譜面は${songs.length}件あり、そのうち${items.length}件を返却しました。並び順: ${ORDER_NOTES[option]}` },
          { type: "text", text: JSON.stringify(items) },
        ],
      };
    },
  );
}
