import { cachedLoad } from "@/lib/cache/cachedLoad";
import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { songMasterRepo } from "@/lib/db/domains/songs/master";
import { IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";
import type { RecommendedPlayOptions } from "@/types/songs/playOptions";
import { highlightedOptions } from "@/utils/songs/playOptions";
import { evaluatePlayOptions, OPTION_PATTERNS } from "./playOptions";
import { recommendedSRandomTier } from "./sRandom";

async function load(): Promise<RecommendedPlayOptions[]> {
  const [songs, ratios] = await Promise.all([songMasterRepo.listTextageCharts(IIDX_LEVELS.map(Number)), songPatternsRepo.getAllTopRatios(OPTION_PATTERNS)]);
  return songs.flatMap((song) => {
    const evaluated = evaluatePlayOptions(ratios.get(song.songId) ?? new Map(), recommendedSRandomTier(song));
    if (!evaluated || !song.difficulty) return [];
    return [{ title: song.title, difficulty: song.difficulty, "1P": highlightedOptions(evaluated["1P"]), "2P": highlightedOptions(evaluated["2P"]) }];
  });
}

const cache = cachedLoad(load, 10 * 60 * 1000);

/** 当たり譜面のある全譜面の、おすすめのオプション。変わるのは当たり譜面を作り直したときだけなのでプロセス内に持つ */
export const getRecommendedPlayOptions = cache.get;
