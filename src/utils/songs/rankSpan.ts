import { AAA_RATIO, getRankDetail } from "@/constants/iidx/rankBorders";

export interface RankSpan {
  /** 今いるランクと、その境界からの超過分 */
  from: { label: string; value: number };
  /** 次の目標と、そこまでの不足分 */
  to: { label: string; value: number };
  /** from の境界から to までの進み具合（0〜1） */
  ratio: number;
}

/**
 * EXスコアが、今のDJ RANKの境界から次のランクまでのどこにいるか。
 * AAA以上は、AAAの境界から理論値までを1つの区間として見る
 */
export function rankSpan(exScore: number, maxScore: number): RankSpan {
  const detail = getRankDetail(exScore, maxScore);
  const top = detail.label === "AAA" || detail.label === "MAX-";
  const surplus = top
    ? exScore - Math.ceil(maxScore * AAA_RATIO)
    : detail.surplus;
  const shortage = top ? maxScore - exScore : detail.shortage;
  const length = surplus + shortage;
  return {
    from: { label: top ? "AAA" : detail.label, value: surplus },
    to: { label: top ? "MAX" : detail.nextLabel, value: shortage },
    ratio: length > 0 ? surplus / length : 1,
  };
}
