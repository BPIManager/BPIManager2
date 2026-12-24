import type { DistributionHeadline } from "@/components/partials/common/DashBoard/DistributionChart/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartData } from "@/types/ui/chart";
import {
  rankAtLeast,
  singleBand,
} from "@/utils/dashboard/distributionHighlight";

/** ランクの分布で数える範囲。AAA 以上を揃えるのが一般的な目標のため */
const TARGET_RANK = "AAA";

interface Params {
  /** ランクの分布 */
  data?: ChartData[];
  /** 比べる側の分布。同じ範囲の曲数を横に出す */
  rival?: { data: ChartData[]; name: string };
}

/** ランク分布カードの大きな数字（AAA 以上の曲数）を作る */
export function useRankHeadline({
  data,
  rival,
}: Params): DistributionHeadline | undefined {
  const { t, tFormat } = useTranslation();
  const found = data && rankAtLeast(data, TARGET_RANK);
  if (!found) return undefined;

  const rivalCount = rival?.data
    .filter((d) => found.labels.includes(d.label))
    .reduce((sum, d) => sum + d.count, 0);

  return {
    labels: found.labels,
    value: String(found.count),
    unit: t("dashboard.songUnit"),
    label: tFormat("dashboard.figure.rankAtLeast", { rank: found.from }),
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
    label: tFormat("dashboard.figure.versionBest", { version: versionName }),
    sub: tFormat("dashboard.figure.share", {
      total: found.total,
      percent: found.percent,
    }),
  };
}
