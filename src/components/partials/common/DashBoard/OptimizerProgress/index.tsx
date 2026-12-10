"use client";

import { useState } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useBpiOptimizerMemos } from "@/hooks/analytics/useOptimizeMemo";
import { useCurrentScoreMaps } from "@/hooks/analytics/useCurrentScoreMaps";
import type { StepSortOrder } from "@/utils/goals/sort";
import OptimizerProgressCard from "./ui";

const OptimizerProgressSection = ({ userId }: { userId: string }) => {
  const { fbUser } = useUser();
  const { memos, isMemosLoading } = useBpiOptimizerMemos(userId, fbUser);
  const {
    currentScores,
    currentBpis,
    isLoading: isScoresLoading,
  } = useCurrentScoreMaps(userId);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sortOrder, setSortOrder] = useState<StepSortOrder>("added");

  return (
    <OptimizerProgressCard
      isLoading={isMemosLoading || isScoresLoading}
      memos={memos}
      currentScores={currentScores}
      currentBpis={currentBpis}
      selectedIndex={selectedIndex}
      onSelectIndex={setSelectedIndex}
      sortOrder={sortOrder}
      onSortOrderChange={setSortOrder}
    />
  );
};

export default OptimizerProgressSection;
