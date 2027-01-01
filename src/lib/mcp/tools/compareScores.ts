import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { z } from "zod";
import { SITE_URL } from "@/constants/site/url";
import { encodeTarget } from "@/hooks/analytics/targetCodec";
import { analyzeMatchup, describeOpponents } from "@/lib/analytics/matchup";
import { compareSongs, rankSongs } from "@/lib/analytics/rankSongs";
import { resolveTarget, type ResolvedTarget } from "@/lib/analytics/resolveTarget";
import { scoreDetailRepo } from "@/lib/db/domains/scores/detail";
import { compareScoresSchema } from "@/lib/mcp/schemas";
import type { AnalyticsTarget } from "@/types/analytics";
import type { SongWithScore } from "@/types/songs/score";
import { mapToFlatSong } from "@/utils/logs/getMapFlatten";
import { filterSongsServerSide } from "@/utils/songs/filter";
import { textResult } from "./_chart";

/** 同じ相手を選んだ比較ページ。target は画面のルーターと同じく、encodeTarget の結果をさらにクエリとして符号化する */
function comparePageUrl(targets: AnalyticsTarget[], version: string, levels: string[], difficulties: string[]) {
  const query = new URLSearchParams(targets.map((t) => ["target", encodeTarget(t)]));
  query.set("version", version);
  query.set("levels", levels.join(","));
  query.set("difficulties", difficulties.join(","));
  query.set("page", "1");
  return `${SITE_URL}/analytics?${query}`;
}

const songRow = (song: SongWithScore) => ({
  songId: song.songId,
  title: song.title,
  difficulty: song.difficulty,
  level: song.difficultyLevel,
  notes: song.notes,
  exScore: song.exScore,
  bpi: song.bpi,
});

const CANDIDATES_NOTE = [
  "【選び方】自分の得意・不得意だけで選ばず、相手ごとの差（candidatesのvs）を第一に見て、相手の苦手も理由に使うこと。自分が得意でも、相手も得意な要素は有利とはいえない。",
  "1曲に絞らず、candidatesからroleとelementsの違う5曲前後を、☆11と☆12の両方から挙げ、全員との差・当たり外れ・注意点を付けて並べること。あわせて、相手ごとの得意・苦手と、自分が有利・不利な傾向を短く伝えること。",
  "role: win=全員に勝っている、swingy=全員に勝っているが配置の当たり外れが大きく、自己ベストどおりに出るとは限らない（差がexSdより十分大きければ有利なことは多い）、unknown=スコアがある相手には勝っているが、記録のない相手（vsがnull）がいるので勝てるとは限らない、partial=負けか同点の相手がいる。swingy・unknown・partialはそのことを必ず伝えること。",
  "luck: 配置の当たり外れ。levelはsteady（配置を選ばないか、正規・MIRRORのどちらかで平均以上）・normal・swingy、exSdはRANDOMの並びによるEXスコアの標準偏差、fixedExGainは正規とMIRRORの良いほうの、平均的なRANDOMとの差の見込み。nullはデータなし。おすすめのオプションはget_play_optionsで調べる。",
  "elements: 譜面の主な要素。mineは自分、vsは相手ごとの得意（strong）・苦手（weak）。useOptionは自己ベストを出したときのオプション。",
  "tendencies: ☆ごとの要素の得意・苦手。bpiGapはその要素の曲のBPIと本人の平均との差、edgeは自分のbpiGapが、その要素をいちばん得意とする相手をどれだけ上回るか（プラスなら相手全員より相対的に得意）。相手の傾向は自分もプレイ済みの曲だけで測っている。",
].join("\n");

const failureText = (t: ResolvedTarget) => (t.ok ? [] : [`- ${t.label}: ${t.reason}`]);

export async function compareScores(userId: string, input: z.output<typeof compareScoresSchema>) {
  const { version, order, metric, search, limit } = input;
  const levels = input.levels?.length ? input.levels : ["11", "12"];
  const difficulties = input.difficulties?.length ? input.difficulties : ["ANOTHER", "LEGGENDARIA", "HYPER"];

  const mySongs = (await scoreDetailRepo.getScoresWithDetails(userId, version, {})).map(mapToFlatSong);
  if (mySongs.length === 0) return textResult(`バージョン${version}の自分のスコアがありません。`);

  const resolved = await Promise.all(input.targets.map((t) => resolveTarget(t, { userId, version, mySongs })));
  const failures = resolved.flatMap(failureText);
  const targets = resolved.filter((t) => t.ok);
  if (targets.length === 0) return textResult(`比較できる相手がいません。\n${failures.join("\n")}`);

  const songs = filterSongsServerSide(mySongs, { search }).filter(
    (s) => levels.includes(String(s.difficultyLevel)) && difficulties.includes(s.difficulty),
  );
  const compared = compareSongs(songs, targets.map((t) => t.scores));
  const ranked = rankSongs(compared, order, metric);
  const matchup = order === "winning" ? await analyzeMatchup(mySongs, songs, targets, levels.map(Number), metric) : undefined;
  const winsAt = (level: string) => {
    const rows = compared.filter((c) => String(c.song.difficultyLevel) === level);
    return `☆${level}は${rows.length}譜面中${rows.filter((c) => c.vs.every((v) => v.exDiff > 0)).length}件`;
  };

  const notice = [
    ...(failures.length > 0
      ? [`次の相手は比較に入っていません。ユーザーに伝えて確かめること。\n${failures.join("\n")}`]
      : []),
    `自分と相手の全員がプレイ済みの${compared.length}譜面を比べ、先頭${Math.min(limit, ranked.length)}件を返します。` +
      `全員に勝っている譜面: ${compared.filter((c) => c.vs.every((v) => v.exDiff > 0)).length}件（${levels.map(winsAt).join("、")}）、` +
      `全員に負けている譜面: ${compared.filter((c) => c.vs.every((v) => v.exDiff < 0)).length}件。`,
    ...(targets.some((t) => t.estimated)
      ? ["estimated=true の相手は本人のスコアを使えないため、アリーナランクの平均で代用しています。本人の得意・不得意は反映されていないことを必ず伝えること。"]
      : []),
    ...(matchup ? [`相手の得意・苦手:\n${describeOpponents(targets, matchup.tendencies).join("\n") || "- 本人のスコアを使えないためわからない"}`] : []),
    ...(matchup?.candidates.length ? [CANDIDATES_NOTE] : []),
  ].join("\n");

  return {
    content: [
      { type: "text" as const, text: notice },
      {
        type: "text" as const,
        text: JSON.stringify({
          url: comparePageUrl(targets.map((t) => t.pageTarget), version, levels, difficulties),
          targets: targets.map((t, i) => ({
            label: t.label,
            estimated: t.estimated,
            comparable: compareSongs(songs, [t.scores]).length,
            wins: compared.filter((c) => c.vs[i]!.exDiff > 0).length,
          })),
          candidates: matchup?.candidates.map(({ song, vs, ...rest }) => ({
            ...rest,
            ...songRow(song),
            useOption: song.useOption ?? null,
            vs,
          })),
          tendencies: matchup?.tendencies,
          songs: ranked.slice(0, limit).map(({ song, vs }) => ({ ...songRow(song), vs })),
        }),
      },
    ],
  };
}

export function registerCompareScores(server: McpServer, userId: string) {
  server.registerTool(
    "compare_scores",
    {
      title: "スコアを複数の相手と比較",
      description:
        `対戦相手に投げる曲・勝てる曲を選ぶときに、最初に使うツール（「アリーナで○○、○○、○○と当たった。何を投げればいい?」「○○に刺さる曲は?」）。相手の名前をそれぞれ kind=djName で指定し、order=winning で呼ぶ。` +
        `自分と相手の全曲のスコアを比べ、相手に勝てる候補（candidates）・相手ごとの得意と苦手・自分が有利な傾向（tendencies）をまとめて返す。自分の得意曲や有名な曲から選んだり、スコア一覧を1人ずつ取って見比べたりせず、必ずこのツールの結果から答えること。` +
        `ほかに、BPIM2のユーザー・アリーナランクの平均・過去の自分などとも比べられる。5件まで同時に指定でき、order=losing・closeで負けている曲・接戦の曲も出せる。` +
        `djNameの相手は、本人のスコアを見られればそれと、見られなければ公式ランキングのアリーナランクの平均と比べる。` +
        `結果のvsはtargetsと同じ順で、exDiff・bpiDiffは「自分 − 相手」（プラスなら自分が勝っている）。差は自己ベスト同士の差で、対戦での勝率ではない。` +
        `comparableは両方がプレイ済みの譜面数で、少ない相手がいるときは、その相手を除くか kind=arena に替えて比べ直すとよい。urlは同じ相手を選んだ比較ページのリンクで、回答に添えること。`,
      inputSchema: compareScoresSchema.shape,
    },
    async (input) => compareScores(userId, input),
  );
}
