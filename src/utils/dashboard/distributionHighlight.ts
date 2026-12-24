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
 * 指定した区間以上をまとめる。1曲も無ければ、曲のあるいちばん上の区間まで下げる
 *
 * @param data - 下の区間から順に並んだ分布
 * @returns from は数えはじめの区間。曲が無い分布なら null
 */
export function bandAtLeast(
  data: ChartData[],
  target: string,
): (DistributionHighlight & { from: string }) | null {
  const top = data.findLastIndex((d) => d.count > 0);
  if (top < 0) return null;
  const wanted = data.findIndex((d) => d.label === target);
  const start = wanted < 0 ? top : Math.min(wanted, top);
  const labels = data.slice(start).map((d) => d.label);
  return { ...summarize(data, labels), from: data[start].label };
}

/** 各区間の atLeastCount を合わせる。該当のある区間を濃くする */
export function countAtLeast(data: ChartData[]): DistributionHighlight {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const count = data.reduce((sum, d) => sum + (d.atLeastCount ?? 0), 0);
  return {
    labels: data.filter((d) => d.atLeastCount).map((d) => d.label),
    count,
    total,
    percent: total > 0 ? Math.round((count / total) * 100) : 0,
  };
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
