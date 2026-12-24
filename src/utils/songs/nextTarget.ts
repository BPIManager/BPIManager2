import { BpiCalculator } from "@/lib/bpi";
import { getRankDetail } from "@/constants/iidx/rankBorders";
import type { IBpiBasicSongData } from "@/types/songs/bpi";

/** 次の目標の決め方。bpi は次の 10 刻み、rank は次の DJ LEVEL */
export type NextTargetMode = "bpi" | "rank" | "customBpi" | "customRate";

export interface NextTargetSetting {
  mode: NextTargetMode;
  /** customBpi のときの BPI */
  bpi: number;
  /** customRate のときのスコアレート（%） */
  rate: number;
}

export interface NextTarget {
  /** 目標の名前（"BPI50"・"MAX-"・"95%"。届く EX が無い BPI では "MAX"） */
  label: string;
  /** 目標までに足りない EX スコア。超えているときは負の値 */
  shortage: number;
  /** 目標までの進み具合（0〜1） */
  ratio: number;
}

/** 次の目標にする BPI の刻み */
const BPI_STEP = 10;
/** 決めたスコアレートへの棒の左端。目標からこの割合だけ低いところを 0 にする（DJ LEVEL 2 つ分） */
const RATE_SPAN = 2 / 9;
const BPI_FLOOR = -15;

/** 次に目指す BPI（10 刻み）。ちょうど刻みの上にいるときは、その次の刻み */
export const nextBpiTarget = (bpi: number): number =>
  Math.ceil((bpi + 0.01) / BPI_STEP) * BPI_STEP || 0;

const span = (
  label: string,
  exScore: number,
  from: number,
  to: number,
): NextTarget => ({
  label,
  shortage: to - exScore,
  ratio:
    exScore >= to || to <= from
      ? 1
      : Math.max(0, (exScore - from) / (to - from)),
});

const towardBpi = (
  exScore: number,
  song: IBpiBasicSongData,
  fromBpi: number,
  toBpi: number,
): NextTarget | null => {
  const from = BpiCalculator.calcFromBPI(fromBpi, song);
  const to = BpiCalculator.calcFromBPI(toBpi, song);
  if (from === null || to === null) return null;
  const max = song.notes * 2;
  const isMax = to >= max && (BpiCalculator.calc(max, song) ?? toBpi) < toBpi;
  return span(isMax ? "MAX" : `BPI${toBpi}`, exScore, from, to);
};

const towardRank = (exScore: number, maxScore: number): NextTarget => {
  const { nextLabel, surplus, shortage } = getRankDetail(exScore, maxScore);
  return span(nextLabel, exScore, exScore - surplus, exScore + shortage);
};

/**
 * 設定した決め方での、次の目標と進み具合。BPI を計算できない譜面で BPI を選んでいるときは、次の DJ LEVEL にする
 *
 * @param bpi - 今の BPI。無ければ null
 */
export function nextTargetOf(
  exScore: number,
  bpi: number | null | undefined,
  song: IBpiBasicSongData,
  setting: NextTargetSetting,
): NextTarget {
  const maxScore = song.notes * 2;
  if (setting.mode === "customRate") {
    const to = Math.ceil((maxScore * setting.rate) / 100);
    return span(`${setting.rate}%`, exScore, to - maxScore * RATE_SPAN, to);
  }
  let target: NextTarget | null = null;
  if (setting.mode === "customBpi") {
    const from = setting.bpi > 0 ? 0 : BPI_FLOOR;
    target = towardBpi(exScore, song, from, setting.bpi);
  } else if (setting.mode === "bpi" && bpi != null) {
    const next = nextBpiTarget(bpi);
    target = towardBpi(exScore, song, next - BPI_STEP, next);
    // 保存済みの BPI は丸めてあり、わずかに越えて見えることがある
    if (target) target.shortage = Math.max(target.shortage, 0);
  }
  return target ?? towardRank(exScore, maxScore);
}
