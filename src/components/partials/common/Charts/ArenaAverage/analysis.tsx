"use client";

import type { ArenaAverageData } from "@/types/metrics/arena";
import type { RadarCategory } from "@/types/stats/radar";
import { useArenaAnalysis } from "@/hooks/metrics/useArenaAnalysis";
import BpiScatterChart from "@/components/partials/common/Charts/BpiScatterChart";
import StatCard from "@/components/partials/common/Metrics/StatCard";
import RadarCategoryFilter from "@/components/partials/common/Metrics/RadarCategoryFilter";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiRankingList from "./BpiRankingList";
import BpiHistogram from "./BpiHistogram";
import CategoryBpiComparison from "./CategoryBpiComparison";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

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
      <Stack gap="3xl">
        <RadarCategoryFilter
          selectedCategories={selectedCategories}
          onToggle={onCategoryToggle}
          idPrefix="radar-cat"
        />
        <Inline asChild align="center" justify="center">
          <Text className="py-20" as="div" variant="muted">
            {t("arenaAnalysis.noData")}
          </Text>
        </Inline>
      </Stack>
    );
  }

  return (
    <Stack gap="3xl">
      <RadarCategoryFilter
        selectedCategories={selectedCategories}
        onToggle={onCategoryToggle}
        idPrefix="radar-cat"
      />

      <Grid gap="lg" columns={1} smColumns={3}>
        <StatCard
          label={t("arenaAnalysis.avgTotalBpi")}
          value={totalBpi !== null ? totalBpi.toFixed(2) : "-"}
          accent="text-bpim-primary"
        />
        <StatCard
          label={t("arenaAnalysis.avgSongBpi")}
          value={avgBpi !== null ? avgBpi.toFixed(2) : "-"}
        />
        <StatCard
          label={t("arenaAnalysis.avgScoreRate")}
          value={avgRate !== null ? `${avgRate.toFixed(1)}%` : "-"}
        />
      </Grid>

      <BpiScatterChart
        rank={rank}
        scatterPoints={scatterPoints}
        axisDomain={scatterAxisDomain}
        rankColor={rankColor}
        selectedCategories={selectedCategories}
        user={user}
        userLoading={userLoading}
      />

      <Grid gap="3xl" columns={1} lgColumns={2}>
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
    </Stack>
  );
};

export default ArenaAnalysis;
