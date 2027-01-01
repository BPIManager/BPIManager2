import { songPatternsRepo } from "@/lib/db/domains/songPatterns";
import { round1 } from "./rounding";

/** 標準偏差の目安。☆12 の中央値は約 7 */
const SWINGY_SD = 7;
const FLAT_SD = 3;

/** 配置の当たり外れが、スコアにどれだけ響くか */
export interface PatternLuck {
  /** steady=配置をほとんど選ばないか、正規・MIRROR で平均以上が出る。swingy=振れ幅が大きく、正規・MIRROR も平均より悪い */
  level: "steady" | "normal" | "swingy";
  /** RANDOM の並びによる EX スコアの標準偏差 */
  exSd: number;
  /** 正規と MIRROR の良いほうの、平均的な RANDOM との EX スコアの差 */
  fixedExGain: number;
}

export function luckOf(sd: number, fixedExGain: number): PatternLuck {
  const level = sd < FLAT_SD || fixedExGain >= 0 ? "steady" : sd >= SWINGY_SD ? "swingy" : "normal";
  return { level, exSd: round1(sd), fixedExGain: round1(fixedExGain) };
}

/** 当たり譜面のデータがない譜面は結果に含めない。1 譜面で 5040 行を読むので、譜面を絞ってから呼ぶ */
export async function getPatternLuck(songIds: readonly number[]): Promise<Map<number, PatternLuck>> {
  const rows = await songPatternsRepo.getScoreSpreads(songIds);
  return new Map(rows.map((r) => [r.songId, luckOf(r.sd, r.bestFixedScore)]));
}
