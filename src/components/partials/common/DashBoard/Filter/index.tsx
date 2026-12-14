import { BPI_LEVEL_OPTIONS, BPI_DIFFICULTY_OPTIONS } from "@/constants/iidx/bpiDifficulties";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashboardFilter from "@/components/ui/complex/filter/dashboard-filter";
import { getFilterLabels } from "@/components/ui/complex/filter/filter-labels";

export const DashBoardFilter = ({ withCompare }: { withCompare?: boolean }) => {
  const filter = useStatsFilter();
  const { t, locale } = useTranslation();
  const labels = getFilterLabels(locale);
  return <DashboardFilter
    version={{ label: labels.version, value: filter.version, options: versionsNonDisabledCollection, onChange: filter.setVersion }}
    compare={withCompare ? { label: labels.compare, value: filter.compareVersion || "_none", options: [{ value: "_none", label: t("dashboard.filter.noCompare") }, ...versionsNonDisabledCollection.filter(({ value }) => value !== filter.version)], onChange: (value) => filter.setCompareVersion(value === "_none" ? "" : value) } : undefined}
    level={{ label: labels.level, values: filter.levels, options: BPI_LEVEL_OPTIONS, onToggle: filter.toggleLevel }}
    difficulty={{ label: labels.difficulty, values: filter.diffs, options: BPI_DIFFICULTY_OPTIONS, onToggle: filter.toggleDiff }}
  />;
};
