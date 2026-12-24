import type { ChartData } from "@/types/ui/chart";

/** 分布の中で、カードの大きな数字が数えている範囲 */
export interface DistributionHighlight {
  /** 数えた区間のラベル */
  labels: string[];
  count: number;
  total: number;
  /** total に対する割合（%、整数） */
  percent: number;
}

const summarize = (
  data: ChartData[],
  labels: string[],
): DistributionHighlight => {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const count = data
    .filter((d) => labels.includes(d.label))
    .reduce((sum, d) => sum + d.count, 0);
  return {
    labels,
    count,
    total,
    percent: total > 0 ? Math.round((count / total) * 100) : 0,
  };
};

/**
 * 指定したランク以上をまとめる。1曲も無ければ、曲のあるいちばん上のランクまで下げる
 *
 * @param data - 下のランクから順に並んだ分布
 * @returns from は数えはじめのランク。曲が無い分布なら null
 */
export function rankAtLeast(
  data: ChartData[],
  rank: string,
): (DistributionHighlight & { from: string }) | null {
  const top = data.findLastIndex((d) => d.count > 0);
  if (top < 0) return null;
  const wanted = data.findIndex((d) => d.label === rank);
  const start = wanted < 0 ? top : Math.min(wanted, top);
  const labels = data.slice(start).map((d) => d.label);
  return { ...summarize(data, labels), from: data[start].label };
}

/** いちばん曲の多い区間。曲が無い分布なら null */
export function peakBand(data: ChartData[]): DistributionHighlight | null {
  const peak = data.reduce<ChartData | null>(
    (best, d) => (d.count > (best?.count ?? 0) ? d : best),
    null,
  );
  return peak && summarize(data, [peak.label]);
}

/** 指定した 1 区間 */
export const singleBand = (data: ChartData[], label: string) =>
  summarize(data, [label]);

/**
 * 分布の区間の名前（"30" → "BPI 30〜40"）
 *
 * @param step - 区間の幅。ランク等の幅を持たない分布では省く
 */
export function bandLabel(
  label: string,
  step?: number,
  unit?: "bpi" | "scoreRate",
): string {
  if (step === undefined) return label;
  if (unit === "scoreRate") {
    if (label === "100") return "100%";
    const from = parseInt(label, 10);
    if (isNaN(from)) return label;
    return `${from}% 〜 ${Math.min(from + step, 100)}%`;
  }
  if (label === "<-10") return "BPI < -10";
  if (label === "100+") return "BPI 100+";
  const from = parseInt(label, 10);
  if (isNaN(from)) return label;
  const to = from + step;
  return `BPI ${from} 〜 ${to >= 100 ? "100+" : to}`;
}
