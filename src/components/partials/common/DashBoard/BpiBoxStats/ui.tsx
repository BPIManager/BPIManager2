import type { BpiBoxStatsItem, StatsGroupBy } from "@/types/stats/bpiBoxStats";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import BpiDistributionHistory from "@/components/ui/complex/chart/bpi-distribution-history";
import HelpTooltip from "@/components/ui/help-tooltip";
import { useTranslation } from "@/hooks/common/useTranslation";
import BpiBoxHelpContent from "./HelpContent";
import BpiBoxStatsSkeleton from "./skeleton";

export default function BpiBoxStatsChart({ data, isLoading, groupBy, onGroupByChange }: {
  data?: (BpiBoxStatsItem & { efficiency?: number })[];
  isLoading: boolean;
  groupBy: StatsGroupBy;
  onGroupByChange: (group: StatsGroupBy) => void;
}) {
  const { t } = useTranslation();
  if (isLoading) return <BpiBoxStatsSkeleton />;
  if (!data?.length) return null;
  return <DashboardCard><BpiDistributionHistory data={data} groupBy={groupBy} onGroupByChange={onGroupByChange} help={<HelpTooltip><BpiBoxHelpContent /></HelpTooltip>} labels={{
    granularity: t("filter.granularity"),
    day: { title: t("dashboard.bpiBoxStats.titleDay"), label: t("filter.granularity.day") },
    week: { title: t("dashboard.bpiBoxStats.titleWeek"), label: t("filter.granularity.week") },
    month: { title: t("dashboard.bpiBoxStats.titleMonth"), label: t("filter.granularity.month") },
    upper: t("dashboard.bpiBoxStats.upper"), top25: t("dashboard.bpiBoxStats.top25"), periodBpi: t("dashboard.bpiBoxStats.periodBpi"),
    top75: t("dashboard.bpiBoxStats.top75"), lower: t("dashboard.bpiBoxStats.lower"), efficiency: t("dashboard.bpiBoxStats.efficiency"),
    count: t("dashboard.bpiBoxStats.count"), efficiencyPct: t("dashboard.bpiBoxStats.efficiencyPct"), band2575: t("dashboard.bpiBoxStats.band2575"),
    minMax: t("dashboard.bpiBoxStats.minMax"), songUnit: t("dashboard.songUnit"),
  }} /></DashboardCard>;
}
