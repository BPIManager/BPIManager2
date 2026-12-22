import type { SRandomTier } from "@/constants/iidx/sRandomSongs";
import type { PatternFilter, PlayOption, PlayOptionResult, PlayOptionsBySide, PlayOptionsSide, PlaySideKey } from "@/types/songs/playOptions";

/** 5040 通りの上位この割合に入る並びを「当たり」、下位この割合を「ハズレ」とする */
export const HIT_RATIO = 0.1;
export const MISS_RATIO = 0.2;
/** BPI は最高スコアで決まるので、RANDOM と R-RANDOM は、この回数だけ引いたうちの最良の並びで比べる */
const DRAWS = 3;
/** 期待できる位置の差がこれより小さければ、同じくらいのおすすめとみなす */
const SAME_MARGIN = 0.05;

const NORMAL = "1234567";
const rotate = (s: string, k: number) => s.slice(k) + s.slice(0, k);
const reverse = (s: string) => [...s].reverse().join("");

/** R-RANDOM で出る 12 通り（右・左に 1〜6 個ずらしたものと、その鏡像） */
export const R_RANDOM_PATTERNS: readonly string[] = [1, 2, 3, 4, 5, 6].flatMap((k) => [rotate(NORMAL, k), reverse(rotate(NORMAL, k))]);

/** オプションの評価に使う並び（1P の並び） */
export const OPTION_PATTERNS: readonly string[] = [NORMAL, reverse(NORMAL), ...R_RANDOM_PATTERNS];

/** 当たり譜面の絞り込みで出す並び（1P の並び。どれも左右逆にしても同じ集まりなので 2P も同じ）。random は絞らない */
export const FILTER_PATTERNS: Record<PatternFilter, readonly string[] | null> = {
  random: null,
  regular: [NORMAL, reverse(NORMAL)],
  rRandom: R_RANDOM_PATTERNS,
};

/** 並びで測れるオプション（S-RANDOM 以外） */
export type LaneOption = Exclude<PlayOption, "S-RANDOM">;

/** 出る並びの、期待できる位置（5040 通りの上位何割か。小さいほど良い）を付けた評価 */
interface Rated {
  result: PlayOptionResult & { option: LaneOption };
  expected: number;
}

export interface RatedSide {
  /** すすめる順 */
  rated: Rated[];
  /** ほかより良い並びを引きやすいオプション（同じくらいなら複数）。差がなければ空 */
  recommended: LaneOption[];
}

/** n 通りから DRAWS 回引いたとき、良いほうから i 番目の並びが最良になる確率 */
export const bestOfDraws = (n: number): number[] => Array.from({ length: n }, (_, i) => ((n - i) / n) ** DRAWS - ((n - i - 1) / n) ** DRAWS);

/** 並びを DRAWS 回引いたうちの、最良のものの位置の期待値 */
function expectedBest(ratios: readonly number[]): number {
  const chance = bestOfDraws(ratios.length);
  return [...ratios].sort((a, b) => a - b).reduce((sum, r, i) => sum + r * chance[i]!, 0);
}

const share = (ratios: readonly number[], test: (r: number) => boolean) => ratios.filter(test).length / ratios.length;

/** 正規・MIRROR の並び（1P の並び）。2P は左右逆にして 1P の点で測るので入れ替わる */
export const FIXED_PATTERNS: Record<PlaySideKey, Record<"正規" | "MIRROR", string>> = {
  "1P": { 正規: NORMAL, MIRROR: reverse(NORMAL) },
  "2P": { 正規: reverse(NORMAL), MIRROR: NORMAL },
};

/**
 * 正規・MIRROR・R-RANDOM・RANDOM の評価と、おすすめのオプション
 * @param topRatios 1P の並び → その並び以上に良い並びの割合。OPTION_PATTERNS がすべてそろっていなければ null を返す
 */
export function ratePlayOptions(topRatios: ReadonlyMap<string, number>): Record<PlaySideKey, RatedSide> | null {
  if (OPTION_PATTERNS.some((p) => !topRatios.has(p))) return null;
  const at = (p: string) => topRatios.get(p)!;
  const rRandom = R_RANDOM_PATTERNS.map(at);
  const drawn: Rated[] = [
    {
      result: { option: "R-RANDOM", hitRate: share(rRandom, (r) => r <= HIT_RATIO), missRate: share(rRandom, (r) => r > 1 - MISS_RATIO) },
      expected: expectedBest(rRandom),
    },
    { result: { option: "RANDOM", hitRate: HIT_RATIO, missRate: MISS_RATIO }, expected: 1 / (DRAWS + 1) },
  ];
  const fixed = (option: "正規" | "MIRROR", pattern: string): Rated => ({ result: { option, topRatio: at(pattern) }, expected: at(pattern) });
  const side = (key: PlaySideKey): RatedSide => {
    const patterns = FIXED_PATTERNS[key];
    const rated = [fixed("正規", patterns.正規), fixed("MIRROR", patterns.MIRROR), ...drawn].sort((a, b) => a.expected - b.expected);
    const top = rated.filter((r) => r.expected < rated[0]!.expected + SAME_MARGIN);
    return { rated, recommended: top.length < rated.length ? top.map((r) => r.result.option) : [] };
  };
  return { "1P": side("1P"), "2P": side("2P") };
}

/**
 * 画面に出す形にした評価。向く譜面では S-RANDOM を先頭に加える
 * @param topRatios ratePlayOptions と同じ
 * @param sRandomTier S-RANDOM に向く譜面の、S-RANDOM 難易度表の段階。向かない譜面は null
 */
export function evaluatePlayOptions(topRatios: ReadonlyMap<string, number>, sRandomTier: SRandomTier | null = null): PlayOptionsBySide | null {
  const sides = ratePlayOptions(topRatios);
  if (!sides) return null;
  const view = ({ rated, recommended }: RatedSide): PlayOptionsSide => {
    const options = rated.map((r) => r.result);
    return sRandomTier ? { options: [{ option: "S-RANDOM", tier: sRandomTier }, ...options], recommended: ["S-RANDOM", ...recommended] } : { options, recommended };
  };
  return { "1P": view(sides["1P"]), "2P": view(sides["2P"]) };
}
