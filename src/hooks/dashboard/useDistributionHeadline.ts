import type { DistributionHeadline } from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartData } from "@/types/ui/chart";
import {
  bandAtLeast,
  countAtLeast,
  singleBand,
} from "@/utils/dashboard/distributionHighlight";

/** 分布ごとに数えはじめる区間。BPI 0 はアリーナA帯の平均、AAA は多くの人が目指すランク */
const TARGET = { rank: "AAA", bpi: "0", scoreRate: "90" } as const;

/** 数えはじめの区間の名前 */
const FROM_LABEL = {
  rank: (from: string) => from,
  bpi: (from: string) => `BPI ${from}`,
  scoreRate: (from: string) => `${from}%`,
} as const;

interface Params {
  type: keyof typeof TARGET;
  /** 低いほうから順に並んだ分布 */
  data?: ChartData[];
  /** 比べる側の分布。同じ範囲の曲数を横に出す */
  rival?: { data: ChartData[]; name: string };
  /** BPI の分布で、自分の総合BPI。指定するとこの値以上の曲を数える */
  totalBpi?: number;
}

/** 分布カードの大きな数字（AAA 以上・BPI 0 以上等の曲数）を作る */
export function useDistributionHeadline({
  type,
  data,
  rival,
  totalBpi,
}: Params): DistributionHeadline | undefined {
  const { t, tFormat } = useTranslation();
  const above =
    data && totalBpi !== undefined ? countAtLeast(data) : undefined;
  const band = !above && data ? bandAtLeast(data, TARGET[type]) : undefined;
  const found = above ?? band;
  if (!found) return undefined;

  const rivalCount = above
    ? rival && countAtLeast(rival.data).count
    : rival?.data
        .filter((d) => found.labels.includes(d.label))
        .reduce((sum, d) => sum + d.count, 0);

  return {
    labels: found.labels,
    value: String(found.count),
    unit: t("dashboard.songUnit"),
    label: band
      ? band.from.startsWith("<")
        ? FROM_LABEL[type](band.from)
        : tFormat("dashboard.figure.rankAtLeast", {
            rank: FROM_LABEL[type](band.from),
          })
      : tFormat("dashboard.figure.totalBpiAtLeast", {
          bpi: totalBpi!.toFixed(2),
        }),
    sub: tFormat("dashboard.figure.share", {
      total: found.total,
      percent: found.percent,
    }),
    aside:
      rival && rivalCount !== undefined
        ? [
            {
              label: rival.name,
              value: tFormat("dashboard.figure.songs", { count: rivalCount }),
              tone: "warning",
            },
          ]
        : undefined,
  };
}

/** バージョン別の歴代数で、選んでいるバージョンの曲数を大きな数字にする */
export function useVersionHeadline(
  data: ChartData[],
  version: string,
  versionName: string,
): DistributionHeadline | undefined {
  const { t, tFormat } = useTranslation();
  if (data.length === 0) return undefined;
  const found = singleBand(data, version);
  return {
    labels: found.labels,
    value: String(found.count),
    unit: t("dashboard.songUnit"),
    label: versionName,
    sub: tFormat("dashboard.figure.share", {
      total: found.total,
      percent: found.percent,
    }),
  };
}
