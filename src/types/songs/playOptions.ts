export const PLAY_OPTIONS = ["正規", "MIRROR", "R-RANDOM", "RANDOM", "S-RANDOM"] as const;
export type PlayOption = (typeof PLAY_OPTIONS)[number];
export type PlaySideKey = "1P" | "2P";

/** 1 つのオプションで出る並びの、当たり・ハズレの確率。S-RANDOM は鍵盤の並びで測れないので null */
export interface PlayOptionResult {
  option: PlayOption;
  /** 5040 通りの上位 10% の並びが出る確率（0〜1） */
  hitRate: number | null;
  /** 5040 通りの下位 20% の並びが出る確率（0〜1） */
  missRate: number | null;
  /** 出る並びの押しやすさの平均（5040 通りの平均が 0、標準偏差単位） */
  meanZ: number | null;
  /** ユーザーの高評価の数と、見ている人が高評価しているか（API で足す） */
  upvotes?: number;
  myVote?: boolean;
}

export interface PlayOptionsSide {
  /** おすすめのオプションを先に、あとは当たり確率の高い順 */
  options: PlayOptionResult[];
  /** 当たり確率 − ハズレ確率が、ほかより十分に高いオプション（同じくらいなら複数）。差がなければ空 */
  recommended: PlayOption[];
}

export type PlayOptionsBySide = Record<PlaySideKey, PlayOptionsSide>;

/** GET /songs/[songId]/patterns/options。当たり譜面を作っていない譜面は null */
export type PlayOptionsResponse = PlayOptionsBySide | null;

/** 当たり譜面の一覧を、オプションで出る並びに絞る。random は絞らない（5040 通りすべて） */
export const PATTERN_FILTERS = ["random", "regular", "rRandom"] as const;
export type PatternFilter = (typeof PATTERN_FILTERS)[number];

/** オプション別の当たり確率から開く、当たり譜面の絞り込み。S-RANDOM は鍵盤の並びがないので開かない */
export const FILTER_OF_OPTION: Partial<Record<PlayOption, PatternFilter>> = {
  正規: "regular",
  MIRROR: "regular",
  "R-RANDOM": "rRandom",
  RANDOM: "random",
};
