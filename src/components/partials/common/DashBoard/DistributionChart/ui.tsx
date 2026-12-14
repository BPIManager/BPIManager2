import type { ComponentProps } from "react";
import DistributionChart from "@/components/ui/complex/chart/distribution-chart";
import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import DistributionChartSkeleton from "./skeleton";
import { useTranslation } from "@/hooks/common/useTranslation";

type Props = Omit<ComponentProps<typeof DistributionChart>, "labels"> & {
  isLoading: boolean;
  skeletonCount?: number;
};

export default function DistributionChartView({ isLoading, skeletonCount = 10, ...props }: Props) {
  const { t } = useTranslation();
  if (isLoading) return <DistributionChartSkeleton count={skeletonCount} />;
  if (!props.myData.length) return null;
  return <DashboardCard><DistributionChart {...props} labels={{
    me: t("dashboard.me"), rival: t("dashboard.rival"),
    modeRank: t("dashboard.distribution.modeRank"), modeScoreRate: t("dashboard.distribution.modeScoreRate"),
    chartBar: t("dashboard.distribution.chartBar"), chartPie: t("dashboard.distribution.chartPie"),
    zoomOut: t("dashboard.distribution.zoomOut"), zoomIn: t("dashboard.distribution.zoomIn"),
  }} /></DashboardCard>;
}
