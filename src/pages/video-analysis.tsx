import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { Clapperboard as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import VideoAnalysis from "@/components/partials/features/VideoAnalysis";
import { useTranslation } from "@/hooks/common/useTranslation";

/** 動画分析（ベータ版機能）。処理はすべてブラウザの中で行うので、ログインしていなくても使える */
export default function VideoAnalysisPage() {
  const { t } = useTranslation();
  return (
    <DashboardLayout>
      <Meta title={t("page.videoAnalysis.title")} />
      <PageHeading icon={PageHeadingIcon} title={t("page.videoAnalysis.title")} description={t("page.videoAnalysis.desc")} />
      <PageContainer>
        <VideoAnalysis />
      </PageContainer>
    </DashboardLayout>
  );
}
