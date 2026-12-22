import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import RecommendedOptions from "@/components/partials/features/RecommendedOptions";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function RecommendedOptionsPage() {
  const { t } = useTranslation();
  return (
    <DashboardLayout>
      <Meta
        title={t("nav.recommendedOptions")}
        description="beatmania IIDX の譜面ごとに、正規・MIRROR・R-RANDOM・RANDOM・S-RANDOM のどれが向くかを、理由と一緒に一覧で見られます。"
      />
      <PageHeader title={t("nav.recommendedOptions")} />
      <PageContainer>
        <RecommendedOptions />
      </PageContainer>
    </DashboardLayout>
  );
}
