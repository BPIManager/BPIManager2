import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { z } from "zod";
import { SITE_URL } from "@/constants/site/url";
import { encodeTarget } from "@/hooks/analytics/targetCodec";
import { analyzeMatchup } from "@/lib/analytics/matchup";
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

const CANDIDATES_NOTE =
  "曲を薦めるときは1曲に絞らず、candidatesからroleとelementsの違う5曲前後を、☆11と☆12の両方から、相手ごとの差・当たり外れ・注意点を付けて並べること。" +
  "あわせてtendenciesから、自分の得意・苦手と、相手より有利な傾向・不利な傾向を短く伝えること。" +
  "swingyは配置の当たり外れが大きく、自己ベストどおりに出るとは限らない曲（差がexSdより十分大きければ有利なことは多い）、unknownは相手の記録がないだけで勝てるとは限らない曲、partialは負けている相手がいる曲だと必ず伝えること。";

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
        `自分のスコアを、DJ NAMEで指定した相手・BPIM2のユーザー・アリーナランクの平均・過去の自分などと5件まで同時に比べ、勝っている曲・負けている曲・接戦の曲を返す（BPIM2の比較ページと同じ比較）。` +
        `「アリーナで当たった3人に刺さる曲を教えて」には、3人それぞれを kind=djName で指定し、order=winning で使う。スコア一覧を1人ずつ取って自分で見比べるより、必ずこのツールを使うこと。` +
        `djNameの相手は、本人のスコアを見られれば（公開、またはフォローを承認されている）それと比べ、なければ公式ランキングのアリーナランクの平均で代用する。` +
        `order=winningではcandidatesに、性格の違う候補も☆ごとに入る（songsは差の大きい順の上位だけなので、☆11が少なくなりやすい）。役割（role）は、win=全員に勝っている、swingy=全員に勝っているが配置の当たり外れが大きい、unknown=スコアがある相手には勝っているが、ほかの相手のスコアがない（vsがnull）、partial=一部の相手にだけ勝っている。` +
        `luckは配置の当たり外れで、levelはsteady（配置を選ばないか、正規・MIRRORで平均以上）・normal・swingy、exSdはRANDOMの並びによるEXスコアの振れ幅（標準偏差）、fixedExGainは正規とMIRRORの良いほうの、平均的なRANDOMとのEXスコアの差の見込み。nullはデータがなく当たり外れがわからない曲。elementsは譜面の主な要素で、mineは自分がその要素を得意（strong）か苦手（weak）か、useOptionは自己ベストを出したときのオプション。` +
        `tendenciesは☆ごとの、譜面の要素の得意・苦手。mineが自分、vsが相手（本人のスコアがない相手はnull）で、bpiGapはその要素の曲のBPIと本人の平均との差（曲ごとの出やすさは引いてある）、verdictはstrong・weak・even。edgeは自分のbpiGapが、その要素をいちばん得意とする相手をどれだけ上回るかで、大きい順に並ぶ（プラスなら相手全員より相対的に得意）。相手の傾向は自分もプレイ済みの曲だけで測っている。` +
        `exDiffがexSdと同じくらいしかない曲は、配置しだいで負けうる。「何を投げればいい?」のような質問には、有名な曲や1曲だけで答えず、candidatesから性格の違う5曲前後を挙げること。おすすめのオプションはget_play_optionsで調べる。` +
        `結果のvsはtargetsと同じ順で、exDiff・bpiDiffは「自分 − 相手」（プラスなら自分が勝っている）。winningで並べても上位が勝っている曲とは限らないので、差の符号を確かめること。` +
        `comparableは自分とその相手の両方がプレイ済みの譜面数。少ない相手がいると全員で比べられる譜面が減るので、その相手を除くか kind=arena に替えて比べ直すとよい。` +
        `差は今の自己ベスト同士の差で、対戦での勝率ではない。urlは同じ相手を選んだ比較ページのリンクで、回答に添えること。`,
      inputSchema: compareScoresSchema.shape,
    },
    async (input) => compareScores(userId, input),
  );
}
