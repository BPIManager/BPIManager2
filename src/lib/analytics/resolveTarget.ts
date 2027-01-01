import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { TOP_RANKER_AREA_NAMES, TOP_RANKER_VERSIONS } from "@/constants/iidx/topRankerAreas";
import type { COMPARE_TARGET_KINDS } from "@/constants/logic/analyticsComparison";
import { encodeTopRankerParam } from "@/hooks/analytics/topRankerParam";
import { readArenaAverages } from "@/lib/arena/averages";
import { findPlayersByDjName } from "@/lib/arena/djNames";
import { rivalAggregateRepo } from "@/lib/db/aggregates/rivalScores/aggregate";
import { userDiscoveryRepo } from "@/lib/db/aggregates/userProfiles/discovery";
import { scoreDetailRepo } from "@/lib/db/domains/scores/detail";
import { timelineRepo } from "@/lib/db/domains/scores/timeline";
import { usersRepo } from "@/lib/db/domains/users";
import { checkSelfOrPublicAccess } from "@/lib/mcp/auth";
import { getTopRankerAreaScores } from "@/lib/subhandlers/topRankers/areaScores";
import type { AnalyticsTarget } from "@/types/analytics";
import type { IIDXVersion } from "@/types/iidx/version";
import type { SongWithScore } from "@/types/songs/score";
import { arenaTargetScores, fixedTargetScore, type TargetScore } from "@/utils/analytics/targetScores";

export interface CompareTargetInput {
  kind: (typeof COMPARE_TARGET_KINDS)[number];
  value?: string;
  version?: IIDXVersion;
}

export interface CompareContext {
  userId: string;
  version: IIDXVersion;
  mySongs: SongWithScore[];
}

export type ResolvedTarget =
  | {
      ok: true;
      label: string;
      scores: ReadonlyMap<number, TargetScore>;
      /** 本人のスコアではなく、アリーナランクの平均で代用しているとき true */
      estimated: boolean;
      /** 比較ページで同じ相手を開くための指定 */
      pageTarget: AnalyticsTarget;
    }
  | { ok: false; label: string; reason: string };

type ScoreRow = { songId: number | string; exScore: unknown; bpi: unknown };

const toScores = (rows: ScoreRow[]): Map<number, TargetScore> =>
  new Map(
    rows
      .filter((r) => r.exScore !== null)
      .map((r) => [
        Number(r.songId),
        { exScore: Math.round(Number(r.exScore)), bpi: r.bpi === null ? null : Number(r.bpi) },
      ]),
  );

const userScores = async (userId: string, version: IIDXVersion) =>
  toScores(await scoreDetailRepo.getScoresWithDetails(userId, version, {}));

async function resolveArena(
  rank: string,
  version: string,
  ctx: CompareContext,
  label = `アリーナ${rank}の平均`,
  estimated = false,
): Promise<ResolvedTarget> {
  if (!(A_RANKS as readonly string[]).includes(rank))
    return { ok: false, label, reason: `アリーナ${rank}の平均スコアはありません（${A_RANKS.join("・")}だけ）。` };
  const rows = await Promise.all([readArenaAverages(version, 11), readArenaAverages(version, 12)]).catch(() => null);
  if (!rows) return { ok: false, label, reason: `バージョン${version}のアリーナ平均はありません。` };
  return {
    ok: true,
    label,
    estimated,
    scores: arenaTargetScores(ctx.mySongs, rows.flat(), rank),
    pageTarget: { kind: "arena", param: rank, version, label },
  };
}

/** 本人のスコアを使えればそれを、使えなければ公式ランキングのアリーナランクの平均を相手のスコアとする */
async function resolveDjName(djName: string, version: IIDXVersion, ctx: CompareContext): Promise<ResolvedTarget> {
  const players = await findPlayersByDjName(djName);
  if (players.length === 0)
    return {
      ok: false,
      label: djName,
      reason:
        "公式アリーナのランキングに載っていません。相手のアリーナランクをユーザーに聞き、kind=arena（A1〜A5）で指定してください。",
    };

  const users = await userDiscoveryRepo.searchUsers({
    viewerId: ctx.userId,
    iidxIds: players.map((p) => p.iidxId),
    version,
    limit: players.length,
  });
  const ranks = [...new Set(players.map((p) => p.arenaClass))];

  if (players.length === 1 && users[0]) {
    const { userId, userName } = users[0];
    const scores = await userScores(userId, version);
    if (scores.size > 0)
      return {
        ok: true,
        label: `${djName}（BPIM2: ${userName}）`,
        estimated: false,
        scores,
        pageTarget: { kind: "rival", param: userId, version, label: userName ?? djName },
      };
  }
  if (players.length > 1 && (users.length > 0 || ranks.length > 1)) {
    const rankList = ranks.map((r) => `${r ?? "不明"}が${players.filter((p) => p.arenaClass === r).length}人`).join("、");
    const userList = users.map((u) => `${u.userName}（userId: ${u.userId}）`).join("、");
    return {
      ok: false,
      label: djName,
      reason:
        `同じDJ NAMEの人が${players.length}人います（アリーナランク: ${rankList}）。` +
        (userList ? `そのうちBPIM2でスコアを見られるのは ${userList} です。` : "") +
        "どの人かをユーザーに確かめ、kind=user（userId）か kind=arena（相手のランク）で指定し直してください。",
    };
  }
  const rank = ranks[0];
  if (!rank) return { ok: false, label: djName, reason: "公式ランキングにアリーナランクが載っていません。" };
  return resolveArena(rank, arenaDataVersion, ctx, `${djName}（アリーナ${rank}の平均で代用）`, true);
}

async function resolveUser(targetId: string, version: IIDXVersion, ctx: CompareContext): Promise<ResolvedTarget> {
  const access = await checkSelfOrPublicAccess(ctx.userId, targetId);
  if (!access.allowed) return { ok: false, label: targetId, reason: access.message };
  const [name, scores] = await Promise.all([usersRepo.getUserName(targetId), userScores(targetId, version)]);
  const label = name ?? targetId;
  return { ok: true, label, estimated: false, scores, pageTarget: { kind: "rival", param: targetId, version, label } };
}

async function resolveTopRanker(area: string, version: string): Promise<ResolvedTarget> {
  const label = `${area}の1位`;
  const areaId = TOP_RANKER_AREA_NAMES.findIndex((n) => n === area || n.replace(/[都府県]$/, "") === area);
  if (areaId < 0) return { ok: false, label, reason: "都道府県名が見つかりません（例: 東京都、全国）。" };
  if (!(TOP_RANKER_VERSIONS as readonly string[]).includes(version))
    return { ok: false, label, reason: `都道府県別の1位は、バージョン${TOP_RANKER_VERSIONS.join("・")}だけです。` };
  const rows = await getTopRankerAreaScores(version, areaId);
  return {
    ok: true,
    label,
    estimated: false,
    scores: toScores(rows.map((r) => ({ songId: r.songId, exScore: r.topExScore, bpi: r.topBpi }))),
    pageTarget: { kind: "top-ranker", param: encodeTopRankerParam(version, areaId), label },
  };
}

const VALUE_REQUIRED: readonly string[] = ["djName", "user", "arena", "self-version", "top-ranker"];

/** 比較相手の指定を、譜面ごとのスコアに変える。比較ページで選べる相手に、DJ NAME での指定を加えたもの */
export async function resolveTarget(input: CompareTargetInput, ctx: CompareContext): Promise<ResolvedTarget> {
  const { kind } = input;
  const value = input.value ?? "";
  const version = input.version ?? ctx.version;
  if (VALUE_REQUIRED.includes(kind) && !value) return { ok: false, label: kind, reason: `kind=${kind} には value が必要です。` };

  switch (kind) {
    case "djName":
      return resolveDjName(value, version, ctx);
    case "user":
      return resolveUser(value, version, ctx);
    case "arena":
      return resolveArena(value.toUpperCase(), input.version ?? arenaDataVersion, ctx);
    case "top-ranker":
      return resolveTopRanker(value, input.version ?? TOP_RANKER_VERSIONS.at(-1)!);
    case "self-version": {
      const label = `バージョン${value}の自分`;
      if (value === ctx.version) return { ok: false, label, reason: "自分のスコアと同じバージョンです。" };
      const scores = await userScores(ctx.userId, value as IIDXVersion);
      return { ok: true, label, estimated: false, scores, pageTarget: { kind, param: value, label } };
    }
    case "self-best":
    case "self-best-excl": {
      const label = kind === "self-best" ? "自分の歴代ベスト" : "今作を除く自分の歴代ベスト";
      const rows = await timelineRepo.getBestEverScores({
        userId: ctx.userId,
        currentVersion: ctx.version,
        excludeCurrent: kind === "self-best-excl",
      });
      const scores = toScores(rows.map((r) => ({ songId: r.songId, exScore: r.bestExScore, bpi: r.bestBpi })));
      return { ok: true, label, estimated: false, scores, pageTarget: { kind, label } };
    }
    case "rival-avg": {
      const label = "ライバルの平均";
      const rows = await rivalAggregateRepo.getRivalAvgScores({ userId: ctx.userId, version });
      const scores = toScores(rows.map((r) => ({ songId: r.songId, exScore: r.avgExScore, bpi: r.avgBpi })));
      return { ok: true, label, estimated: false, scores, pageTarget: { kind, version, label } };
    }
    case "rival-top": {
      const label = "ライバルのトップ";
      const rows = await rivalAggregateRepo.getRivalTopScores({ userId: ctx.userId, version });
      const scores = toScores(rows.map((r) => ({ songId: r.songId, exScore: r.topExScore, bpi: r.topBpi })));
      return { ok: true, label, estimated: false, scores, pageTarget: { kind, version, label } };
    }
    case "wr":
    case "aaa":
    case "max-": {
      const label = { wr: "全国トップ", aaa: "AAA", "max-": "MAX-" }[kind];
      const scores = new Map(
        ctx.mySongs.flatMap((s) => {
          const score = fixedTargetScore(kind, s);
          return score ? [[s.songId, score] as const] : [];
        }),
      );
      return { ok: true, label, estimated: false, scores, pageTarget: { kind, label } };
    }
  }
}
