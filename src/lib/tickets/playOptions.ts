import type { SRandomTier } from "@/constants/iidx/sRandomSongs";
import type { PatternFilter, PlayOptionResult, PlayOptionsBySide, PlayOptionsSide } from "@/types/songs/playOptions";

/** 5040 通りの上位この割合に入る並びを「当たり」、下位この割合を「ハズレ」とする */
export const HIT_RATIO = 0.1;
export const MISS_RATIO = 0.2;
/** BPI は最高スコアで決まるので、RANDOM と R-RANDOM は、この回数だけ引いたうちの最良の並びで正規・MIRROR と比べる */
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

/** 出る並びの、期待できる位置（5040 通りの上位何割か。小さいほど良い）を付けた評価 */
interface Rated {
  result: PlayOptionResult;
  expected: number;
}

/** 並びを draws 回引いたうちの、最良のものの位置の期待値 */
function expectedBest(ratios: readonly number[], draws: number): number {
  const n = ratios.length;
  const sorted = [...ratios].sort((a, b) => a - b);
  return sorted.reduce((sum, r, i) => sum + r * (((n - i) / n) ** draws - ((n - i - 1) / n) ** draws), 0);
}

const share = (ratios: readonly number[], test: (r: number) => boolean) => ratios.filter(test).length / ratios.length;

/** R-RANDOM と RANDOM の評価。画面の当たり確率と食い違わないよう、当たり確率の高いほうに、2 つのうち良いほうの期待値を付ける */
function rateDrawn(rRandom: readonly number[]): Rated[] {
  const hitRate = share(rRandom, (r) => r <= HIT_RATIO);
  const results: PlayOptionResult[] = [
    { option: "R-RANDOM", hitRate, missRate: share(rRandom, (r) => r > 1 - MISS_RATIO) },
    { option: "RANDOM", hitRate: HIT_RATIO, missRate: MISS_RATIO },
  ];
  if (hitRate <= HIT_RATIO) results.reverse();
  const expected = [expectedBest(rRandom, DRAWS), 1 / (DRAWS + 1)].sort((a, b) => a - b);
  return results.map((result, i) => ({ result, expected: expected[i]! }));
}

/**
 * 正規・MIRROR・R-RANDOM・RANDOM の評価と、おすすめのオプション。向く譜面では S-RANDOM を先頭に加える。
 * 2P は並びを左右逆にして 1P の点で測るので、正規と MIRROR が入れ替わる
 * @param topRatios 1P の並び → その並び以上に良い並びの割合。OPTION_PATTERNS がすべてそろっていなければ null を返す
 * @param sRandomTier S-RANDOM に向く譜面の、S-RANDOM 難易度表の段階。向かない譜面は null
 */
export function evaluatePlayOptions(topRatios: ReadonlyMap<string, number>, sRandomTier: SRandomTier | null = null): PlayOptionsBySide | null {
  if (OPTION_PATTERNS.some((p) => !topRatios.has(p))) return null;
  const at = (p: string) => topRatios.get(p)!;
  const drawn = rateDrawn(R_RANDOM_PATTERNS.map(at));
  const fixed = (option: "正規" | "MIRROR", pattern: string): Rated => ({ result: { option, topRatio: at(pattern) }, expected: at(pattern) });
  const side = (normal: string, mirror: string): PlayOptionsSide => {
    const rated = [fixed("正規", normal), fixed("MIRROR", mirror), ...drawn].sort((a, b) => a.expected - b.expected);
    const top = rated.filter((r) => r.expected < rated[0]!.expected + SAME_MARGIN);
    const options = rated.map((r) => r.result);
    const recommended = top.length < rated.length ? top.map((r) => r.result.option) : [];
    return sRandomTier ? { options: [{ option: "S-RANDOM", tier: sRandomTier }, ...options], recommended: ["S-RANDOM", ...recommended] } : { options, recommended };
  };
  return { "1P": side(NORMAL, reverse(NORMAL)), "2P": side(reverse(NORMAL), NORMAL) };
}
