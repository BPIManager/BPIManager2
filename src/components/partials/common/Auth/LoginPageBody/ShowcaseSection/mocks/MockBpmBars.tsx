import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import ComparisonBars from "@/components/ui/complex/chart/comparison-bars";
import { useTranslation } from "@/hooks/common/useTranslation";
import { BPM_MOCK_DATA } from "../mocks";

export const MockBpmBars = () => {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <ComparisonBars
        title={t("login.showcase.weakness.bpmTitle")}
        firstLabel={t("dashboard.me")}
        secondLabel={t("dashboard.rival")}
        minimum={-15}
        maximum={60}
        rows={BPM_MOCK_DATA.map(({ label, myBpi, rivalBpi }) => ({ label, first: myBpi, second: rivalBpi }))}
      />
    </DashboardCard>
  );
};
