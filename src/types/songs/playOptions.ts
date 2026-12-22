import type { SRandomTier } from "@/constants/iidx/sRandomSongs";

export const PLAY_OPTIONS = ["正規", "MIRROR", "R-RANDOM", "RANDOM", "S-RANDOM"] as const;
export type PlayOption = (typeof PLAY_OPTIONS)[number];
export type PlaySideKey = "1P" | "2P";

/** 出る並びが 1 つに決まるオプション */
export interface FixedOptionResult {
  option: "正規" | "MIRROR";
  /** 5040 通りのうち、その並び以上に良い並びの割合（0〜1） */
  topRatio: number;
}

/** 並びを抽選するオプション */
export interface RandomOptionResult {
  option: "R-RANDOM" | "RANDOM";
  /** 5040 通りの上位 10% の並びが出る確率（0〜1） */
  hitRate: number;
  /** 5040 通りの下位 20% の並びが出る確率（0〜1） */
  missRate: number;
}

/** 1 音ずつ抽選するので、並びの良し悪しでは測れない。向く譜面にだけ出す */
export interface SRandomOptionResult {
  option: "S-RANDOM";
  tier: SRandomTier;
}

/** 1 つのオプションの評価。高評価の数と、見ている人が高評価しているかは API で足す */
export type PlayOptionResult = (FixedOptionResult | RandomOptionResult | SRandomOptionResult) & { upvotes?: number; myVote?: boolean };

export interface PlayOptionsSide {
  /** すすめる順 */
  options: PlayOptionResult[];
  /** ほかより良い並びを引きやすいオプション（同じくらいなら複数）。差がなければ空 */
  recommended: PlayOption[];
}

export type PlayOptionsBySide = Record<PlaySideKey, PlayOptionsSide>;

/** GET /songs/[songId]/patterns/options。当たり譜面を作っていない譜面は null */
export type PlayOptionsResponse = PlayOptionsBySide | null;

/** 1 譜面の、サイドごとのおすすめのオプション（曲名と難易度で引く。songs と allSongs は songId が違うため） */
export interface RecommendedPlayOptions extends Record<PlaySideKey, PlayOption[]> {
  title: string;
  difficulty: string;
}

/** GET /songs/play-options。当たり譜面を作っていない譜面は含まない */
export interface RecommendedPlayOptionsResponse {
  items: RecommendedPlayOptions[];
}

/** 当たり譜面の一覧を、オプションで出る並びに絞る。random は絞らない（5040 通りすべて） */
export const PATTERN_FILTERS = ["random", "regular", "rRandom"] as const;
export type PatternFilter = (typeof PATTERN_FILTERS)[number];

/** 推奨オプションから開く、当たり譜面の絞り込み。S-RANDOM には当てはまる並びがない */
export const FILTER_OF_OPTION: Partial<Record<PlayOption, PatternFilter>> = {
  正規: "regular",
  MIRROR: "regular",
  "R-RANDOM": "rRandom",
  RANDOM: "random",
};
