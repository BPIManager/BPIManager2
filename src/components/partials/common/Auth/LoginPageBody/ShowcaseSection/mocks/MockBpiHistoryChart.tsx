import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import BpiHistoryChart from "@/components/ui/complex/chart/bpi-history-chart";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPI_HISTORY_MOCK } from "../mocks";

export const MockBpiHistoryChart = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <BpiHistoryChart title={t("login.showcase.growth.chartTitle")} bpiLabel="BPI" countLabel={t("dashboard.playCount")} points={BPI_HISTORY_MOCK} />
    </DashboardCard>
  );
};
