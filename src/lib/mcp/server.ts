import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerGetMyScores } from "@/lib/mcp/tools/getMyScores";
import { registerSearchUsers } from "@/lib/mcp/tools/searchUsers";
import { registerGetMyFollows } from "@/lib/mcp/tools/getMyFollows";
import { registerGetUserScores } from "@/lib/mcp/tools/getUserScores";
import { registerSearchSongs } from "@/lib/mcp/tools/searchSongs";
import { registerUpdateMyScore } from "@/lib/mcp/tools/updateMyScore";
import { registerGetMyDashboard } from "@/lib/mcp/tools/getMyDashboard";
import { registerGetSongRivals } from "@/lib/mcp/tools/getSongRivals";
import { registerAnalyzeChart } from "@/lib/mcp/tools/analyzeChart";
import { registerRecommendPractice } from "@/lib/mcp/tools/recommendPractice";
import { registerGetMyWeakness } from "@/lib/mcp/tools/getMyWeakness";
import { registerFindSongsByOption } from "@/lib/mcp/tools/findSongsByOption";
import { registerGetPlayOptions } from "@/lib/mcp/tools/getPlayOptions";
import { registerGetHitPatterns } from "@/lib/mcp/tools/getHitPatterns";
import { registerGetChartNotes } from "@/lib/mcp/tools/getChartNotes";
import { registerShowChartImage } from "@/lib/mcp/tools/showChartImage";
import { registerCompareScores } from "@/lib/mcp/tools/compareScores";

/** ツールを選ぶ前に AI が読む案内。読まないクライアントもあるので、同じ内容を各ツールの説明にも書く */
const INSTRUCTIONS =
  "対戦相手・ライバルなど、ほかの人が出てくる質問（「アリーナで○○と当たった。何を投げればいい?」「○○に勝てる曲は?」）では、最初にcompare_scoresを呼ぶこと。" +
  "自分の得意曲や得意な傾向だけで選ぶと、相手も得意な曲を薦めてしまう。自分のスコアだけを返すツールの結果から答えないこと。";

export function createMcpServer(userId: string) {
  const server = new McpServer({ name: "bpim2", version: "1.0.0" }, { instructions: INSTRUCTIONS });

  registerGetMyScores(server, userId);
  registerSearchUsers(server, userId);
  registerGetMyFollows(server, userId);
  registerGetUserScores(server, userId);
  registerSearchSongs(server);
  registerUpdateMyScore(server, userId);
  registerGetMyDashboard(server, userId);
  registerGetSongRivals(server, userId);
  registerCompareScores(server, userId);
  registerAnalyzeChart(server);
  registerRecommendPractice(server);
  registerGetMyWeakness(server, userId);
  registerFindSongsByOption(server);
  registerGetPlayOptions(server);
  registerGetHitPatterns(server);
  registerGetChartNotes(server);
  registerShowChartImage(server);

  return server;
}
