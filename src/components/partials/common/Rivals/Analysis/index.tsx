"use client";

import { useState } from "react";
import type { SongWithRival } from "@/types/songs/score";
import type { RadarCategory } from "@/types/stats/radar";
import { ALL_RADAR_CATEGORIES } from "@/constants/iidx/radars";
import { IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { useRivalAnalysis } from "@/hooks/social/useRivalAnalysis";
import BpiScatterChart from "@/components/partials/common/Charts/BpiScatterChart";
import RadarCategoryFilter from "@/components/partials/common/Metrics/RadarCategoryFilter";
import { useTranslation } from "@/hooks/common/useTranslation";
import SongFilter, { type DifficultyName } from "./SongFilter";
import DiffRankingList from "./DiffRankingList";
import CategoryBpiComparison from "./CategoryBpiComparison";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const LEVELS = [11, 12] as const;
const DIFFICULTIES = IIDX_DIFFICULTIES;

interface RivalAnalysisProps {
  songs: SongWithRival[] | undefined;
  rivalName?: string;
}

const RivalAnalysis = ({ songs, rivalName }: RivalAnalysisProps) => {
  const { t, tFormat } = useTranslation();
  const [selectedCategories, setSelectedCategories] = useState<
    Set<RadarCategory>
  >(new Set(ALL_RADAR_CATEGORIES));
  const [selectedLevels, setSelectedLevels] = useState<Set<number>>(
    new Set(LEVELS),
  );
  const [selectedDifficulties, setSelectedDifficulties] = useState<
    Set<DifficultyName>
  >(new Set(DIFFICULTIES));

  const handleToggle = (cat: RadarCategory) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const handleLevelToggle = (level: number) => {
    setSelectedLevels((prev) => {
      const next = new Set(prev);
      if (next.has(level)) {
        next.delete(level);
      } else {
        next.add(level);
      }
      return next;
    });
  };

  const handleDifficultyToggle = (diff: DifficultyName) => {
    setSelectedDifficulties((prev) => {
      const next = new Set(prev);
      if (next.has(diff)) {
        next.delete(diff);
      } else {
        next.add(diff);
      }
      return next;
    });
  };

  const filteredSongs = songs?.filter(
    (s) =>
      selectedLevels.has(s.difficultyLevel) &&
      selectedDifficulties.has(s.difficulty as DifficultyName),
  );

  const {
    scatterPoints,
    axisDomain,
    winCount,
    lossCount,
    avgBpiDiff,
    topWins,
    topLosses,
    categoryStats,
  } = useRivalAnalysis(filteredSongs, selectedCategories);

  const label = rivalName ?? t("rivals.analysis.rival");

  return (
    <Flex direction="col" gap={6} pad="lg">
      <SongFilter
        selectedLevels={selectedLevels}
        selectedDifficulties={selectedDifficulties}
        onLevelToggle={handleLevelToggle}
        onDifficultyToggle={handleDifficultyToggle}
      />
      <RadarCategoryFilter
        selectedCategories={selectedCategories}
        onToggle={handleToggle}
        idPrefix="rival-cat"
      />

      <Grid cols={{ base: 1, sm: 3 }} gap={3}>
        <StatTile
          label={t("rivals.analysis.winCount")}
          value={songs ? String(winCount) : "-"}
          tone="success"
        />
        <StatTile
          label={t("rivals.analysis.lossCount")}
          value={songs ? String(lossCount) : "-"}
          tone="danger"
        />
        <StatTile
          label={t("rivals.analysis.avgBpiDiff")}
          value={
            avgBpiDiff !== null
              ? `${avgBpiDiff >= 0 ? "+" : ""}${avgBpiDiff.toFixed(2)}`
              : "-"
          }
          tone={
            avgBpiDiff === null
              ? "default"
              : avgBpiDiff >= 0
                ? "success"
                : "danger"
          }
        />
      </Grid>

      <BpiScatterChart
        rank={label}
        title={tFormat("rivals.analysis.bpiVs", { rival: label })}
        xLabel={tFormat("rivals.analysis.rivalBpiLabel", { rival: label })}
        scatterPoints={scatterPoints}
        axisDomain={axisDomain}
        rankColor="#f59e0b"
        selectedCategories={selectedCategories}
        user={{ userId: "rival-analysis" }}
        userLoading={songs === undefined}
      />

      <Grid cols={{ base: 1, lg: 2 }} gap={6}>
        <DiffRankingList
          title={tFormat("rivals.analysis.topWins", { count: topWins.length })}
          items={topWins}
          isWin
        />
        <DiffRankingList
          title={tFormat("rivals.analysis.topLosses", {
            rival: label,
            count: topLosses.length,
          })}
          items={topLosses}
          isWin={false}
        />
      </Grid>

      <CategoryBpiComparison stats={categoryStats} rivalName={label} />
    </Flex>
  );
};

export default RivalAnalysis;
