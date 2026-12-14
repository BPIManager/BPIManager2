import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { BarChart2 as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import ReusableMenuItem from "@/components/partials/features/Metrics/Menu/ui";
import { Swords, Table } from "lucide-react";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function SettingsPage() {
  const { t } = useTranslation();
  return (
    <DashboardLayout>
      <PageHeading icon={PageHeadingIcon}
        title={t("page.metrics.title")}
        description={t("page.metrics.desc")}
      />
      <Meta
        title={t("page.metrics.title")}
        description={t("page.metrics.desc")}
      />

      <PageContainer>
        <ReusableMenuItem
          href="/metrics/AAADifficultyTable"
          icon={Table}
          title={t("page.metrics.aaaChart")}
          subtitle={<>{t("page.metrics.aaaChartDesc")}</>}
          iconColor="blue.400"
        />
        <ReusableMenuItem
          href={`/metrics/arenaAverage/${arenaDataVersion}?difficultyLevel=12`}
          icon={Swords}
          title={t("page.metrics.arenaAverage")}
          subtitle={<>{t("page.metrics.arenaAverageDesc")}</>}
          iconColor="blue.400"
        />
      </PageContainer>
    </DashboardLayout>
  );
}
