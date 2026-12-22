import type { RuleId } from "@bpim/lane-ticket";
import type { SRandomTier } from "@/constants/iidx/sRandomSongs";
import type { PlayOption, PlayOptionResult } from "@/types/songs/playOptions";
import type { SongListItem } from "@/types/songs/songInfo";

/** 並びの良し悪しの理由。ex は RANDOM の平均的な並びと比べた EX スコアの差（正が良い） */
export interface OptionReason {
  rule: RuleId;
  ex: number;
}

/** 推奨オプションの一覧の 1 譜面 */
export interface RecommendedOptionSong extends Omit<SongListItem, "elements"> {
  /** すべてのオプションの評価（すすめる順） */
  options: PlayOptionResult[];
  /** 選んだオプションと同じくらいすすめる、ほかのオプション */
  ties: PlayOption[];
  /** すすめないオプションのうち最良のものと比べた、EX スコアの差の見込み。点の内訳がない譜面と S-RANDOM は null */
  gain: number | null;
  /** 選んだオプションの良い所。RANDOM では、正規・MIRROR の悪い所 */
  reasons: OptionReason[];
  /** S-RANDOM を選んだときだけ */
  sRandom: { tier: SRandomTier; bursts: number; scratch: number } | null;
}

/** GET /songs/recommended-options */
export interface RecommendedOptionsResponse {
  total: number;
  items: RecommendedOptionSong[];
}
