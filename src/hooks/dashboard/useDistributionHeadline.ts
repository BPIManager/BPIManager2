import type { DistributionHeadline } from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartData } from "@/types/ui/chart";
import {
  bandLabel,
  peakBand,
  rankAtLeast,
  singleBand,
} from "@/utils/dashboard/distributionHighlight";

/** ランクの分布で数える範囲。AAA 以上を揃えるのが一般的な目標のため */
const TARGET_RANK = "AAA";

interface Params {
  data?: ChartData[];
  /** 比べる側の分布。同じ範囲の曲数を横に出す */
  rival?: { data: ChartData[]; name: string };
  type: "rank" | "bpi" | "scoreRate";
  /** 区間の幅。rank では使わない */
  step?: number;
}

/** 分布カードの大きな数字を作る。ランクは AAA 以上の曲数、それ以外はいちばん多い帯の曲数 */
export function useDistributionHeadline({
  data,
  rival,
  type,
  step,
}: Params): DistributionHeadline | undefined {
  const { t, tFormat } = useTranslation();
  if (!data) return undefined;

  const rank = type === "rank" ? rankAtLeast(data, TARGET_RANK) : null;
  const found = type === "rank" ? rank : peakBand(data);
  if (!found) return undefined;

  const rivalCount = rival?.data
    .filter((d) => found.labels.includes(d.label))
    .reduce((sum, d) => sum + d.count, 0);

  return {
    labels: found.labels,
    value: String(found.count),
    unit: t("dashboard.songUnit"),
    label: rank
      ? tFormat("dashboard.figure.rankAtLeast", { rank: rank.from })
      : bandLabel(found.labels[0], step, type === "bpi" ? "bpi" : "scoreRate"),
    sub: rank
      ? tFormat("dashboard.figure.share", {
          total: rank.total,
          percent: rank.percent,
        })
      : tFormat("dashboard.figure.peakShare", { percent: found.percent }),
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
    label: tFormat("dashboard.figure.versionBest", { version: versionName }),
    sub: tFormat("dashboard.figure.share", {
      total: found.total,
      percent: found.percent,
    }),
  };
}
