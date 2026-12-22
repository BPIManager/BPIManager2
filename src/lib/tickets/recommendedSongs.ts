import { RULE_IDS, type RuleId } from "@bpim/lane-ticket";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { S_RANDOM_SONGS, S_RANDOM_TIERS } from "@/constants/iidx/sRandomSongs";
import { cachedLoad } from "@/lib/cache/cachedLoad";
import { songOptionBreakdownsRepo } from "@/lib/db/domains/songOptionBreakdowns";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { songSearchRepo } from "@/lib/db/domains/songs/search";
import { groupBy } from "@/utils/common/groupBy";
import type { PlayOption, PlaySideKey } from "@/types/songs/playOptions";
import type { OptionReason, RecommendedOptionSong } from "@/types/songs/recommendedOptions";
import { bestOfDraws, FIXED_PATTERNS, OPTION_PATTERNS, R_RANDOM_PATTERNS, ratePlayOptions, type LaneOption, type RatedSide } from "./playOptions";

const TTL_MS = 10 * 60_000;
const MAX_REASONS = 2;
/** 理由として挙げる、EX スコアの差の下限 */
const MIN_REASON_EX = 1;
/** RANDOM を 3 回引いたうちの最良の並びが、平均よりどれだけ良いか（標準偏差を 1 とする） */
const RANDOM_BEST_SD = 0.84;

type Breakdown = Record<RuleId, number>;
type Song = Awaited<ReturnType<typeof songSearchRepo.getSongList>>[number];

/** 1 譜面の、並びごとの評価のもと */
export interface OptionData {
  /** 1P の並び → その並び以上に良い並びの割合 */
  topRatios: ReadonlyMap<string, number>;
  /** 1P の並び → 点の内訳。まだ計算していない譜面は null */
  breakdowns: ReadonlyMap<string, Breakdown> | null;
  /** 5040 通りの点の標準偏差。breakdowns がなければ null */
  sd: number | null;
}

const totalOf = (b: Breakdown) => RULE_IDS.reduce((sum, r) => sum + b[r], 0);

/** 内訳を重み付きで足す。weights の和は 1 */
const mix = (items: readonly Breakdown[], weights: readonly number[]): Breakdown =>
  Object.fromEntries(RULE_IDS.map((r) => [r, items.reduce((sum, b, i) => sum + b[r] * weights[i]!, 0)])) as Breakdown;

/** 良いほうから（sign = 1）、または悪いほうから（sign = -1）、目立つ項目を選ぶ */
function topReasons(b: Breakdown, sign: 1 | -1): OptionReason[] {
  return RULE_IDS.map((rule) => ({ rule, ex: b[rule] }))
    .filter(({ ex }) => ex * sign >= MIN_REASON_EX)
    .sort((x, y) => (y.ex - x.ex) * sign)
    .slice(0, MAX_REASONS);
}

/** オプションごとの、EX スコアの見込み（RANDOM の平均的な並びとの差）と理由 */
function explain(data: OptionData, side: PlaySideKey): Record<LaneOption, { ex: number; reasons: OptionReason[] }> | null {
  const { breakdowns, sd } = data;
  if (!breakdowns || sd === null || OPTION_PATTERNS.some((p) => !breakdowns.has(p))) return null;
  const at = (p: string) => breakdowns.get(p)!;
  const normal = at(FIXED_PATTERNS[side].正規);
  const mirror = at(FIXED_PATTERNS[side].MIRROR);
  const drawn = R_RANDOM_PATTERNS.map(at).sort((a, b) => totalOf(b) - totalOf(a));
  const rRandom = mix(drawn, bestOfDraws(drawn.length));
  const own = (b: Breakdown) => ({ ex: totalOf(b), reasons: topReasons(b, 1) });
  return {
    正規: own(normal),
    MIRROR: own(mirror),
    "R-RANDOM": own(rRandom),
    // RANDOM は決まった並びがないので、代わりに正規・MIRROR の悪い所を理由にする
    RANDOM: { ex: RANDOM_BEST_SD * sd, reasons: topReasons(mix([normal, mirror], [0.5, 0.5]), -1) },
  };
}

export interface Recommendation {
  side: RatedSide;
  ties: LaneOption[];
  gain: number | null;
  reasons: OptionReason[];
  /** すすめないオプションのうち最良のものとの、期待できる位置の差（大きいほどすすめる） */
  advantage: number;
}

/** 選んだオプションをすすめる譜面なら、ほかのオプションとの差と理由。すすめない譜面は null */
export function recommendationOf(data: OptionData, option: LaneOption, sideKey: PlaySideKey): Recommendation | null {
  const side = ratePlayOptions(data.topRatios)?.[sideKey];
  if (!side?.recommended.includes(option)) return null;
  const others = side.rated.filter((r) => !side.recommended.includes(r.result.option));
  const explained = explain(data, sideKey);
  return {
    side,
    ties: side.recommended.filter((o) => o !== option),
    gain: explained && Math.max(0, explained[option].ex - Math.max(...others.map((r) => explained[r.result.option].ex))),
    reasons: explained?.[option].reasons ?? [],
    advantage: others[0]!.expected - side.rated.find((r) => r.result.option === option)!.expected,
  };
}

/** ほかに同じくらいのオプションがない譜面を先に、それぞれ差の大きい順に並べる */
export const compareRecommendations = (a: Recommendation, b: Recommendation): number =>
  Math.min(a.ties.length, 1) - Math.min(b.ties.length, 1) || (b.gain ?? -1) - (a.gain ?? -1) || b.advantage - a.advantage;

const keyOf = (s: { title: string; difficulty: string | null }) => `${s.title}[${s.difficulty}]`;

async function loadAll() {
  const [songs, ratios, breakdowns] = await Promise.all([
    songSearchRepo.getSongList(latestVersion),
    songPatternsRepo.getRatiosOfAllSongs(OPTION_PATTERNS),
    songOptionBreakdownsRepo.getAll(),
  ]);
  const ratiosOf = groupBy(ratios, (r) => r.songId);
  const breakdownsOf = groupBy(breakdowns, (b) => b.songId);
  const data = new Map<number, OptionData>();
  for (const [songId, rows] of ratiosOf) {
    const inner = breakdownsOf.get(songId);
    const byPattern = inner ? new Map(inner.map((b) => [b.pattern, b])) : null;
    // 点の合計 ÷ 平均からの離れ方。誤差が小さいよう、いちばん離れた並びから求める
    const far = rows.reduce((a, b) => (Math.abs(Number(b.z)) > Math.abs(Number(a.z)) ? b : a));
    const farBreakdown = byPattern?.get(far.pattern);
    data.set(songId, {
      topRatios: new Map(rows.map((r) => [r.pattern, Number(r.topRatio)])),
      breakdowns: byPattern,
      sd: farBreakdown && Number(far.z) !== 0 ? totalOf(farBreakdown) / Number(far.z) : null,
    });
  }
  return { songs, data };
}

const all = cachedLoad(loadAll, TTL_MS);

/** テスト用に、読み込んだ結果を捨てる */
export const clearRecommendedSongs = all.clear;

interface FindParams {
  option: PlayOption;
  side: PlaySideKey;
  levels: readonly number[];
  /** 空ならすべての難易度 */
  difficulties: readonly string[];
}

const viewOf = (song: Song) => ({ ...song, difficulty: song.difficulty ?? "", bpm: song.bpm ?? "", textage: song.textage ?? "" });

/** 選んだオプションをすすめる譜面を、すすめる順に並べる。S-RANDOM は S-RANDOM 難易度表の、難しい順 */
export async function findRecommendedSongs({ option, side, levels, difficulties }: FindParams): Promise<RecommendedOptionSong[]> {
  const { songs, data } = await all.get();
  const targets = songs.filter((s) => levels.includes(Number(s.difficultyLevel)) && (difficulties.length === 0 || difficulties.includes(s.difficulty ?? "")));

  if (option === "S-RANDOM") {
    const byKey = new Map(targets.map((s) => [keyOf(s), s]));
    return S_RANDOM_TIERS.flatMap((tier) =>
      S_RANDOM_SONGS[tier].flatMap(({ recommended, bursts, scratch, ...rest }) => {
        const song = byKey.get(keyOf(rest));
        if (!recommended || !song) return [];
        const rated = data.get(song.songId) && ratePlayOptions(data.get(song.songId)!.topRatios)?.[side];
        return [{ ...viewOf(song), options: rated ? rated.rated.map((r) => r.result) : [], ties: [], gain: null, reasons: [], sRandom: { tier, bursts, scratch } }];
      }),
    );
  }

  return targets
    .flatMap((song) => {
      const found = data.get(song.songId);
      const rec = found && recommendationOf(found, option, side);
      return rec ? [{ song, rec }] : [];
    })
    .sort((a, b) => compareRecommendations(a.rec, b.rec))
    .map(({ song, rec }) => ({ ...viewOf(song), options: rec.side.rated.map((r) => r.result), ties: rec.ties, gain: rec.gain, reasons: rec.reasons, sRandom: null }));
}
