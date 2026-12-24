import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import ReusableMenuItem from "@/components/partials/features/Metrics/Menu/ui";
import { Swords, Table } from "lucide-react";
import { arenaDataVersion } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";

export default function SettingsPage() {
  const { t } = useTranslation();
  return (
    <DashboardLayout>
      <PageHeader
        title={t("page.metrics.title")}
        description={t("page.metrics.desc")}
      />
      <Meta
        title={t("page.metrics.title")}
        description={t("page.metrics.desc")}
      />

      <PageContainer>
        <Flex direction="col" gap={3}>
          <ReusableMenuItem
            href="/metrics/AAADifficultyTable"
            icon={Table}
            title={t("page.metrics.aaaChart")}
            subtitle={<>{t("page.metrics.aaaChartDesc")}</>}
          />
          <ReusableMenuItem
            href={`/metrics/arenaAverage/${arenaDataVersion}?difficultyLevel=12`}
            icon={Swords}
            title={t("page.metrics.arenaAverage")}
            subtitle={<>{t("page.metrics.arenaAverageDesc")}</>}
          />
        </Flex>
      </PageContainer>
    </DashboardLayout>
  );
}
