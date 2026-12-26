import type { ReactNode } from "react";
import DistributionChart, {
  type DistributionHeadline,
} from "@/components/partials/common/DashBoard/DistributionChart/ui";
import type { ChartData } from "@/types/ui/chart";
import {
  averageBpi,
  averageScoreRate,
  sessionBpi,
  type SongAverage,
} from "@/utils/logs/songAverages";
import {
  getBpiDistribution,
  getRankDistribution,
} from "@/utils/logs/getDistribution";
import { RANK_COLORS } from "@/constants/theme/djRankColor";
import { getBpiColor } from "@/constants/theme/bpiColor";
import { useBpiStep } from "@/hooks/common/useBpiStep";
import { useTranslation } from "@/hooks/common/useTranslation";
import Grid from "@/components/ui/complex/layout/box/grid";
import GroupAverages from "./groupAverages";
import SessionBpiLabel from "./sessionBpiLabel";
import type { BatchDetailItem } from "@/types/logs/batchDetail";

/** 曲のまとまりの BPI・DJ RANK の分布。見出しに全体と内訳（BPIは難易度別、スコアレートはレベル別） */
const SongDistributions = ({
  songs,
  session = false,
  isSharing = false,
}: {
  songs: BatchDetailItem[];
  /** 1 回分の更新。BPI は平均でなく「今日のBPI」を出す */
  session?: boolean;
  isSharing?: boolean;
}) => {
  const { t } = useTranslation();
  const { bpiStep, handleStepFiner, handleStepCoarser } = useBpiStep(5);

  const bpiData = getBpiDistribution(songs, bpiStep);
  const rankData = getRankDistribution(songs);
  const headlineOf = (
    average: SongAverage | null,
    label: ReactNode,
    unit: string | undefined,
    format: (value: number, digits: number) => string,
    bandOf: (average: number) => ChartData[],
  ): DistributionHeadline | undefined =>
    average
      ? {
          value: format(average.value, 2),
          unit,
          label,
          labels: bandOf(average.value)
            .filter((d) => d.count > 0)
            .map((d) => d.label),
          breakdown: (
            <GroupAverages
              items={average.groups}
              format={(v) => format(v, 1)}
              unit={unit}
            />
          ),
        }
      : undefined;
  const bpiHeadline = headlineOf(
    session ? sessionBpi(songs) : averageBpi(songs),
    session ? (
      <SessionBpiLabel withHelp={!isSharing} />
    ) : (
      t("logs.detail.averageBpi")
    ),
    undefined,
    (v, digits) => v.toFixed(digits),
    (v) => getBpiDistribution([{ current: { bpi: v } }], bpiStep),
  );
  const rankHeadline = headlineOf(
    averageScoreRate(songs),
    t("logs.detail.averageScoreRate"),
    "%",
    (v, digits) => (v * 100).toFixed(digits),
    (v) => getRankDistribution([{ notes: 1, current: { exScore: v * 2 } }]),
  );

  return (
    <Grid cols={{ base: 1, lg: 2 }} gap={4}>
      <DistributionChart
        title={t("logs.detail.bpiDist")}
        hue="bpi"
        headline={
          bpiHeadline ??
          (session
            ? {
                value: "—",
                label: <SessionBpiLabel withHelp={!isSharing} />,
                labels: bpiData.map((d) => d.label),
              }
            : undefined)
        }
        myData={bpiData}
        isLoading={false}
        getColor={getBpiColor}
        stepControl={{
          step: bpiStep,
          onStepFiner: handleStepFiner,
          onStepCoarser: handleStepCoarser,
          canStepFiner: true,
          canStepCoarser: true,
        }}
      />
      <DistributionChart
        title={t("logs.detail.rankDist")}
        hue="rank"
        headline={rankHeadline}
        myData={rankData}
        isLoading={false}
        getColor={(l) => RANK_COLORS[l]}
      />
    </Grid>
  );
};

export default SongDistributions;
