import { IIDX_LEVELS, IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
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
    level={{ label: labels.level, values: filter.levels, options: IIDX_LEVELS.map((value) => ({ value, label: "☆" + value })), onToggle: filter.toggleLevel }}
    difficulty={{ label: labels.difficulty, values: filter.diffs, options: IIDX_DIFFICULTIES.map((value) => ({ value, label: value[0].toUpperCase() })), onToggle: filter.toggleDiff }}
  />;
};
