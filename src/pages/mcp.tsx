import DashboardLayout from "@/components/partials/shell/DashboardLayout";
import { PageContainer } from "@/components/ui/complex/layout/page-header/page-header";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import McpGuide from "@/components/partials/features/McpGuide";
import { GUIDE_TEXT } from "@/constants/mcp/guideContent";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function McpGuidePage() {
  const { locale } = useTranslation();

  return (
    <DashboardLayout>
      <Meta
        title={GUIDE_TEXT.title[locale]}
        description={GUIDE_TEXT.lead[locale]}
      />
      <PageContainer>
        <McpGuide />
      </PageContainer>
    </DashboardLayout>
  );
}
