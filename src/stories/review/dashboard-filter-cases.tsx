import { useState } from "react";
import { IIDX_DIFFICULTIES, IIDX_LEVELS } from "@/constants/iidx/bpiDifficulties";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { FilterProvider, useStatsFilter } from "@/contexts/stats/FilterContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { DashBoardFilter as CurrentDashboardFilter } from "@/components/partials/common/DashBoard/Filter";
import CurrentAAAFilter from "@/components/partials/common/Metrics/AAATable/selector";
import DashboardFilter from "@/components/ui/complex/filter/dashboard-filter";
import { getFilterLabels } from "@/components/ui/complex/filter/filter-labels";
import type { CardDisplay, CustomGoalConfig, GoalType, GroupingMode } from "@/types/metrics/aaa";
import AAAFilterProposal from "./aaa-filter-proposal";
import type { ReviewCase } from "./ReviewComparison";

function DashboardFilterExample() {
  const filter = useStatsFilter();
  const { t, locale } = useTranslation();
  const labels = getFilterLabels(locale);
  return (
    <DashboardFilter
      version={{
        label: labels.version,
        value: filter.version,
        options: versionsNonDisabledCollection,
        onChange: (value) => {
          if (value === filter.compareVersion) filter.setCompareVersion("");
          filter.setVersion(value);
        },
      }}
      compare={{
        label: labels.compare,
        value: filter.compareVersion || "_none",
        options: [{ value: "_none", label: t("dashboard.filter.noCompare") }, ...versionsNonDisabledCollection.filter(({ value }) => value !== filter.version)],
        onChange: (value) => filter.setCompareVersion(value === "_none" ? "" : value),
      }}
      level={{ label: labels.level, values: filter.levels, options: IIDX_LEVELS.map((value) => ({ value, label: "☆" + value })), onToggle: filter.toggleLevel }}
      difficulty={{ label: labels.difficulty, values: filter.diffs, options: IIDX_DIFFICULTIES.map((value) => ({ value, label: value[0].toUpperCase() })), onToggle: filter.toggleDiff }}
    />
  );
}

function AAAFilterExample({ current = false }: { current?: boolean }) {
  const [version, setVersion] = useState<string>(latestVersion);
  const [level, setLevel] = useState(12);
  const [goal, setGoal] = useState<GoalType>("aaa");
  const [custom, setCustom] = useState<CustomGoalConfig | null>(null);
  const [grouping, setGrouping] = useState<GroupingMode>("target");
  const [showAbove, setShowAbove] = useState(true);
  const [showBelow, setShowBelow] = useState(true);
  const [maxDiffFilter, setMaxDiffFilter] = useState<number>();
  const [cardDisplay, setCardDisplay] = useState<CardDisplay>("bpi");
  const [radar, setRadar] = useState<string[]>([]);
  const Component = current ? CurrentAAAFilter : AAAFilterProposal;
  return (
    <Component
      version={{ value: version, onChange: setVersion }}
      level={{ value: level, onChange: setLevel }}
      goal={{ value: goal, onChange: setGoal, custom, onCustomChange: setCustom }}
      grouping={{ value: grouping, onChange: setGrouping }}
      achievement={{ showAbove, onShowAboveChange: setShowAbove, showBelow, onShowBelowChange: setShowBelow }}
      distToGoal={{ maxDiffFilter, onMaxDiffFilterChange: setMaxDiffFilter }}
      cardDisplay={{ value: cardDisplay, onChange: setCardDisplay }}
      radar={{ value: radar, onChange: setRadar }}
    />
  );
}

export const dashboardFilterCases: ReviewCase[] = [
  {
    label: "ダッシュボードのフィルタカード",
    sources: ["common/DashBoard/Filter/index.tsx"],
    current: <FilterProvider><CurrentDashboardFilter withCompare /></FilterProvider>,
    proposal: <FilterProvider><DashboardFilterExample /></FilterProvider>,
  },
  {
    label: "AAA 達成難易度表のフィルタカード",
    sources: ["common/Metrics/AAATable/selector.tsx"],
    current: <AAAFilterExample current />,
    proposal: <AAAFilterExample />,
  },
];
