import type { SRandomTier } from "@/constants/iidx/sRandomSongs";
import { IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";
import { cachedLoad } from "@/lib/cache/cachedLoad";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import type { PlayOption, PlaySideKey } from "@/types/songs/playOptions";
import { highlightedOptions } from "@/utils/songs/playOptions";
import { evaluatePlayOptions, HIT_RATIO, MISS_RATIO, OPTION_PATTERNS, R_RANDOM_PATTERNS } from "./playOptions";
import { percent, round1 } from "./rounding";
import { recommendedSRandomTier } from "./sRandom";
import { patternForLookup } from "./songPatterns";

const NORMAL = "1234567";
const MIRROR = "7654321";

/** 並びが 1 つに決まるオプション。exGain は平均的な RANDOM の並びとの EX スコアの差の見込み */
export interface FixedReason {
  topPercent: number;
  exGain: number;
}

/** 1 譜面・1 サイドの、推奨オプションとその根拠になる数字 */
export interface OptionReasons {
  /** 曲の詳細で目立たせるものと同じ */
  recommended: PlayOption[];
  /** すすめる順 */
  order: PlayOption[];
  regular: FixedReason;
  mirror: FixedReason;
  rRandom: { hitPercent: number; missPercent: number; averageExGain: number; bestExGain: number };
  random: { hitPercent: number; missPercent: number };
  sRandomTier: SRandomTier | null;
}

/**
 * 推奨オプションの根拠。当たり譜面がそろっていない譜面は null
 * @param topRatios 1P の並び → その並び以上に良い並びの割合
 * @param scores 1P の並び → 平均的な RANDOM の並びとの EX スコアの差の見込み
 */
export function explainOptions(topRatios: ReadonlyMap<string, number>, scores: ReadonlyMap<string, number>, tier: SRandomTier | null, side: PlaySideKey): OptionReasons | null {
  const evaluated = evaluatePlayOptions(topRatios, tier)?.[side];
  if (!evaluated || OPTION_PATTERNS.some((p) => !scores.has(p))) return null;
  const fixed = (pattern: string): FixedReason => {
    const key = patternForLookup(pattern, side);
    return { topPercent: percent(topRatios.get(key)!), exGain: round1(scores.get(key)!) };
  };
  const ratios = R_RANDOM_PATTERNS.map((p) => topRatios.get(p)!);
  const gains = R_RANDOM_PATTERNS.map((p) => scores.get(p)!);
  const share = (test: (r: number) => boolean) => percent(ratios.filter(test).length / ratios.length);
  return {
    recommended: highlightedOptions(evaluated),
    order: evaluated.options.map((o) => o.option),
    regular: fixed(NORMAL),
    mirror: fixed(MIRROR),
    rRandom: {
      hitPercent: share((r) => r <= HIT_RATIO),
      missPercent: share((r) => r > 1 - MISS_RATIO),
      averageExGain: round1(gains.reduce((s, g) => s + g, 0) / gains.length),
      bestExGain: round1(Math.max(...gains)),
    },
    random: { hitPercent: percent(HIT_RATIO), missPercent: percent(MISS_RATIO) },
    sRandomTier: tier,
  };
}

export interface SongOptionReasons extends OptionReasons {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
}

async function load() {
  const [songs, ratios, scores] = await Promise.all([
    songMasterRepo.listTextageCharts(IIDX_LEVELS.map(Number)),
    songPatternsRepo.getAllTopRatios(OPTION_PATTERNS),
    songPatternsRepo.getAllPatternScores(OPTION_PATTERNS),
  ]);
  const of = (side: PlaySideKey): SongOptionReasons[] =>
    songs.flatMap((song) => {
      const reasons = explainOptions(ratios.get(song.songId) ?? new Map(), scores.get(song.songId) ?? new Map(), recommendedSRandomTier(song), side);
      if (!reasons || !song.difficulty) return [];
      return [{ songId: song.songId, title: song.title, difficulty: song.difficulty, difficultyLevel: Number(song.difficultyLevel), ...reasons }];
    });
  return { "1P": of("1P"), "2P": of("2P") };
}

const cache = cachedLoad(load, 10 * 60 * 1000);

/** S-RANDOM は易しい段階から並べる */
const TIER_ORDER = "DCBAS";

/** そのオプションを使う意味が大きいほど大きい値 */
const MERIT: Record<PlayOption, (s: OptionReasons) => number> = {
  正規: (s) => s.regular.exGain,
  MIRROR: (s) => s.mirror.exGain,
  "R-RANDOM": (s) => s.rRandom.hitPercent,
  RANDOM: (s) => -Math.max(s.regular.exGain, s.mirror.exGain),
  "S-RANDOM": (s) => -TIER_ORDER.indexOf(s.sRandomTier ?? "S"),
};

/** そのオプションが推奨の譜面を、使う意味の大きい順に返す。RANDOM は、正規・MIRROR のままだと損が大きい順 */
export async function findSongsByOption(option: PlayOption, side: PlaySideKey, levels: readonly number[]): Promise<SongOptionReasons[]> {
  const songs = (await cache.get())[side];
  const merit = MERIT[option];
  return songs.filter((s) => s.recommended.includes(option) && levels.includes(s.difficultyLevel)).sort((a, b) => merit(b) - merit(a) || a.songId - b.songId);
}

/** 1 譜面の推奨オプションとその根拠。当たり譜面を作っていない譜面は null */
export async function getOptionReasons(songId: number, song: { title: string; difficulty: string | null }, side: PlaySideKey): Promise<OptionReasons | null> {
  const [ratios, scores] = await Promise.all([songPatternsRepo.getTopRatios(songId, OPTION_PATTERNS), songPatternsRepo.getPatternScores(songId, OPTION_PATTERNS)]);
  return explainOptions(ratios, scores, recommendedSRandomTier(song), side);
}
