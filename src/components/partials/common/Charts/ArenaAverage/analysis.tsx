"use client";

import type { ArenaAverageData } from "@/types/metrics/arena";
import type { RadarCategory } from "@/types/stats/radar";
import { useArenaAnalysis } from "@/hooks/metrics/useArenaAnalysis";
import BpiScatterChart from "@/components/partials/common/Charts/BpiScatterChart";
import RadarCategoryFilter from "@/components/partials/common/Metrics/RadarCategoryFilter";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiRankingList from "./BpiRankingList";
import BpiHistogram from "./BpiHistogram";
import CategoryBpiComparison from "./CategoryBpiComparison";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import CardLead from "@/components/ui/complex/layout/card-lead/card-lead";

interface ArenaAnalysisProps {
  data: ArenaAverageData[];
  rank: string;
  version: string;
  selectedCategories: Set<RadarCategory>;
  onCategoryToggle: (cat: RadarCategory) => void;
}

const ArenaAnalysis = ({
  data,
  rank,
  version,
  selectedCategories,
  onCategoryToggle,
}: ArenaAnalysisProps) => {
  const {
    user,
    userLoading,
    rankColor,
    songsWithArenaBpi,
    scatterPoints,
    totalBpi,
    avgRate,
    avgBpi,
    topSongs,
    bottomSongs,
    maxAbsBpi,
    scatterAxisDomain,
    categoryBpiStats,
  } = useArenaAnalysis(data, rank, version, selectedCategories);
  const { t } = useTranslation();

  if (songsWithArenaBpi.length === 0) {
    return (
      <Flex direction="col" gap={4}>
        <RadarCategoryFilter
          selectedCategories={selectedCategories}
          onToggle={onCategoryToggle}
          idPrefix="radar-cat"
        />
        <Flex
          align="center"
          justify="center"
          padY="4xl"
          textStyle="lead"
          tone="muted"
        >
          {t("arenaAnalysis.noData")}
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex direction="col" gap={4}>
      <RadarCategoryFilter
        selectedCategories={selectedCategories}
        onToggle={onCategoryToggle}
        idPrefix="radar-cat"
      />

      <DashCard hue="arena">
        <CardLead
          title={t("arenaAnalysis.avgTotalBpi")}
          figure={{
            value: totalBpi !== null ? totalBpi.toFixed(2) : "-",
            label: rank,
            aside: [
              {
                label: t("arenaAnalysis.avgSongBpi"),
                value: avgBpi !== null ? avgBpi.toFixed(2) : "-",
              },
              {
                label: t("arenaAnalysis.avgScoreRate"),
                value: avgRate !== null ? `${avgRate.toFixed(1)}%` : "-",
              },
            ],
          }}
        />
      </DashCard>

      <BpiScatterChart
        rank={rank}
        scatterPoints={scatterPoints}
        axisDomain={scatterAxisDomain}
        rankColor={rankColor}
        selectedCategories={selectedCategories}
        user={user}
        userLoading={userLoading}
      />

      <Grid cols={{ base: 1, lg: 2 }} gap={4}>
        <BpiRankingList
          title={t("arenaAnalysis.topSongs")}
          songs={topSongs}
          maxAbsBpi={maxAbsBpi}
        />
        <BpiRankingList
          title={t("arenaAnalysis.bottomSongs")}
          songs={bottomSongs}
          maxAbsBpi={maxAbsBpi}
          reverse
        />
      </Grid>

      <BpiHistogram songs={songsWithArenaBpi} rankColor={rankColor} />

      <CategoryBpiComparison
        stats={categoryBpiStats}
        rank={rank}
        user={user}
        userLoading={userLoading}
      />
    </Flex>
  );
};

export default ArenaAnalysis;
