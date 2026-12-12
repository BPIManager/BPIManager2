import type { PatternFilter, PlayOption, PlayOptionResult, PlayOptionsBySide } from "@/types/songs/playOptions";

/** 5040 通りの上位この割合に入る並びを「当たり」、下位この割合を「ハズレ」とする */
export const HIT_RATIO = 0.1;
export const MISS_RATIO = 0.2;
/**
 * S-RANDOM をすすめる、ガチ押しのノーツの割合（鍵盤のノーツのうち）の下限。☆12 の thunder HOUSE NATION Remix LEG（約 0.70）・
 * GRID KNIGHT LEG（約 0.52）・255 A（約 0.41）は上回り、ガチ押しが一部だけの譜面（約 0.3 以下）は下回る
 */
export const S_RANDOM_GACHI_RATIO = 0.4;
/** おすすめのオプションとして出すのに要る、ほかのオプションとの差（当たり確率 − ハズレ確率） */
const RECOMMEND_MARGIN = 0.1;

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

/** 1 つの並びの、5040 通りの中での位置 */
export interface LayoutStanding {
  /** その並び以上に良い並びの割合（0〜1） */
  topRatio: number;
  /** 5040 通りの平均からの離れ方（標準偏差単位） */
  z: number;
}

const resultOf = (option: PlayOption, layouts: readonly LayoutStanding[]): PlayOptionResult => ({
  option,
  hitRate: layouts.filter((l) => l.topRatio <= HIT_RATIO).length / layouts.length,
  missRate: layouts.filter((l) => l.topRatio > 1 - MISS_RATIO).length / layouts.length,
  meanZ: layouts.reduce((s, l) => s + l.z, 0) / layouts.length,
});

const value = (r: PlayOptionResult) => (r.hitRate ?? 0) - (r.missRate ?? 0);

/** おすすめを先に、あとは当たり確率の高い順（同じならハズレ確率の低い順） */
const ordered = (options: PlayOptionResult[], recommended: readonly PlayOption[]) =>
  [...options].sort(
    (a, b) =>
      Number(recommended.includes(b.option)) - Number(recommended.includes(a.option)) ||
      (b.hitRate ?? 0) - (a.hitRate ?? 0) ||
      (a.missRate ?? 0) - (b.missRate ?? 0),
  );

/**
 * 正規・MIRROR・R-RANDOM・RANDOM それぞれの当たり・ハズレの確率と、おすすめのオプション。
 * 2P は並びを左右逆にして 1P の点で測るので、正規と MIRROR が入れ替わる。ガチ押しばかりの譜面は S-RANDOM をすすめる
 * @param byPattern 1P の並び → その並びの位置。OPTION_PATTERNS がすべてそろっていなければ null を返す
 * @param gachiRatio 鍵盤のノーツのうちガチ押しの割合。分からなければ null
 */
export function evaluatePlayOptions(byPattern: ReadonlyMap<string, LayoutStanding>, gachiRatio: number | null = null): PlayOptionsBySide | null {
  const at = (p: string) => byPattern.get(p);
  if (OPTION_PATTERNS.some((p) => !at(p))) return null;
  const rRandom = resultOf("R-RANDOM", R_RANDOM_PATTERNS.map((p) => at(p)!));
  const random: PlayOptionResult = { option: "RANDOM", hitRate: HIT_RATIO, missRate: MISS_RATIO, meanZ: 0 };
  const sRandom = gachiRatio !== null && gachiRatio >= S_RANDOM_GACHI_RATIO;
  const side = (normal: string, mirror: string) => {
    const options = [resultOf("正規", [at(normal)!]), resultOf("MIRROR", [at(mirror)!]), rRandom, random];
    const best = Math.max(...options.map(value));
    // ほかと十分に差があるときだけ出す。最高とほぼ同じものはすべて出す
    const top = options.filter((o) => value(o) > best - RECOMMEND_MARGIN);
    const rest = Math.max(...options.filter((o) => !top.includes(o)).map(value));
    // RANDOM 以外は、当たりがハズレより出やすいときだけすすめる
    const worth = best > 0 || (top.length === 1 && top[0] === random);
    const clear = worth && top.length < options.length && best - rest >= RECOMMEND_MARGIN;
    if (sRandom) {
      const recommended: PlayOption[] = ["S-RANDOM"];
      return { options: ordered([...options, { option: "S-RANDOM", hitRate: null, missRate: null, meanZ: null }], recommended), recommended };
    }
    const recommended = clear ? top.map((o) => o.option) : [];
    return { options: ordered(options, recommended), recommended };
  };
  return { "1P": side(NORMAL, reverse(NORMAL)), "2P": side(reverse(NORMAL), NORMAL) };
}
